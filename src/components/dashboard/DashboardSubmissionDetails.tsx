import React from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Label } from '@/components/ui/label';
import { format } from 'date-fns';
import { VoucherSubmission } from '@/hooks/useVoucherSubmissions';
import { Button } from '@/components/ui/button';
import { Copy } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { toast } from 'sonner';
import { calculatePayoutAmount, generateWhatsAppMessage } from '@/utils/submissionUtils';
import CopyToClipboard from '@/components/CopyToClipboard';

interface DashboardSubmissionDetailsProps {
  submission: VoucherSubmission | null;
  isSheetOpen: boolean;
  setIsSheetOpen: (open: boolean) => void;
}

const DashboardSubmissionDetails: React.FC<DashboardSubmissionDetailsProps> = ({
  submission,
  isSheetOpen,
  setIsSheetOpen,
}) => {

  const displayedPayoutAmount = submission ? calculatePayoutAmount(submission) : 0;

  const getStatusEmoji = (sub: VoucherSubmission) => {
    // Always display the actual status, regardless of sell_batch_id
    switch (sub.status) {
      case 'approved':
        return '✅ Approved';
      case 'rejected':
        return '❌ Rejected';
      case 'pending':
      default:
        return '⏳ Pending Verification';
    }
  };

  const getPaymentStatusText = (paymentStatus: VoucherSubmission['payment_status']) => {
    switch (paymentStatus) {
      case 'pending_payment':
        return '⏳ Pending Payment';
      case 'payment_done':
        return '✅ Payment Done';
      default:
        return 'N/A';
    }
  };

  const generatePaymentDetailsText = (sub: VoucherSubmission): string => {
    if (sub.payment_method === 'UPI' && sub.upi_id) {
      return `UPI ID: ${sub.upi_id}`;
    } else if (sub.payment_method === 'Bank Transfer') {
      const bankInfo = [];
      if (sub.bank_name) bankInfo.push(`Bank Name: ${sub.bank_name}`);
      if (sub.bank_account_number) bankInfo.push(`Account No.: ${sub.bank_account_number}`);
      if (sub.ifsc_code) bankInfo.push(`IFSC Code: ${sub.ifsc_code}`);
      return bankInfo.join(', ');
    }
    return 'N/A';
  };

  const generateFullDetailsText = (sub: VoucherSubmission): string => {
    const formattedExpiryDate = format(sub.expiry_date, 'dd/MM/yyyy');
    const formattedCreatedAt = format(sub.created_at, 'dd/MM/yyyy HH:mm');
    const payoutText = displayedPayoutAmount > 0 ? `₹${displayedPayoutAmount.toFixed(2)}` : 'N/A';
    const paymentStatusText = getPaymentStatusText(sub.payment_status);
    const paymentDetails = generatePaymentDetailsText(sub);

    let details = `
Submission ID: ${sub.id}
User ID: ${sub.user_id || 'N/A'}
Name: ${sub.full_name}
WhatsApp Number: ${sub.phone_number}
Email: ${sub.email || 'N/A'}
Voucher Brand: ${sub.brand}
Amount: ₹${sub.gift_card_value.toFixed(2)}
Payout Amount (Calculated): ${payoutText}
Voucher Code: ${sub.voucher_code}
Voucher PIN: ${sub.pin || 'N/A'}
Expiry Date: ${formattedExpiryDate}
Additional Details: ${sub.additional_info || 'N/A'}
Payment Method: ${sub.payment_method}
Payment Details: ${paymentDetails}
Current Status: ${getStatusEmoji(sub)}
`;

    if (sub.status === 'approved') { // Only show sub-status if actually approved
      details += `Sub-Status: ${sub.sub_status || 'N/A'}\n`;
      if (sub.payment_status === 'payment_done' && sub.transaction_id) {
        details += `Transaction ID: ${sub.transaction_id}\n`;
      }
    } else if (sub.status === 'rejected') {
      details += `Reject Reason: ${sub.reject_reason || 'N/A'}\n`;
    }
    
    if (sub.sell_batch_id) { // Always show sell batch ID if present
      details += `Sell Batch ID: ${sub.sell_batch_id}\n`;
    }

    details += `Payment Status: ${paymentStatusText}
Submission Date: ${formattedCreatedAt}
Admin Notes: ${sub.admin_notes || 'N/A'}
    `.trim();

    return details;
  };

  const generateSummaryText = (sub: VoucherSubmission): string => {
    const formattedExpiryDate = format(sub.expiry_date, 'dd/MM/yyyy');
    const payoutText = displayedPayoutAmount > 0 ? `₹${displayedPayoutAmount.toFixed(2)}` : 'N/A';
    const paymentStatusText = getPaymentStatusText(sub.payment_status);

    let summary = `
*Submission Summary - GC BAZAR*
ID: ${sub.id}
User ID: ${sub.user_id || 'N/A'}
Name: ${sub.full_name}
WhatsApp: ${sub.phone_number}
Brand: ${sub.brand}
Amount: ₹${sub.gift_card_value.toFixed(2)}
Payout (Calculated): ${payoutText}
Voucher Code: ${sub.voucher_code}
Expiry: ${formattedExpiryDate}
Status: ${getStatusEmoji(sub)}
`;
    if (sub.status === 'approved' && sub.sub_status) { // Only show sub-status if actually approved
      summary += `Sub-Status: ${sub.sub_status}\n`;
    }
    if (sub.status === 'approved' && sub.payment_status === 'payment_done' && sub.transaction_id) { // If approved and payment done, show transaction ID
      summary += `Transaction ID: ${sub.transaction_id}\n`;
    } else if (sub.status === 'rejected' && sub.reject_reason) {
      summary += `Reject Reason: ${sub.reject_reason}\n`;
    }
    if (sub.sell_batch_id) { // Always show sell batch ID if present
      summary += `Sell Batch ID: ${sub.sell_batch_id}\n`;
    }
    summary += `Payment Status: ${paymentStatusText}
Admin Notes: ${sub.admin_notes || 'N/A'}
    `.trim();
    return summary;
  };

  const handleCopyAllDetails = async () => {
    if (!submission) return;
    try {
      await navigator.clipboard.writeText(generateFullDetailsText(submission));
      toast.success('All details copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy:', err);
      toast.error('Failed to copy details.', {
        description: 'Please try again or copy manually.',
      });
    }
  };

  const handleCopySummary = async () => {
    if (!submission) return;
    try {
      await navigator.clipboard.writeText(generateSummaryText(submission));
      toast.success('Summary copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy summary:', err);
      toast.error('Failed to copy summary.', {
        description: 'Please try again or copy manually.',
      });
    }
  };

  const handleShareOnWhatsApp = () => {
    if (!submission) return;
    const message = generateWhatsAppMessage(submission, displayedPayoutAmount);
    const whatsappLink = `https://wa.me/${submission.phone_number}?text=${encodeURIComponent(message)}`;
    window.open(whatsappLink, '_blank');
    toast.success('WhatsApp chat opened with submission summary!');
  };

  return (
    <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
      <SheetContent side="right" className="w-full sm:max-w-[400px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Submission Details</SheetTitle>
          <SheetDescription>
            Detailed information for submission ID: {submission?.id}
          </SheetDescription>
        </SheetHeader>
        {submission && (
          <div className="grid gap-4 py-4 text-sm">
            <div className="grid grid-cols-1 items-center gap-2">
              <Label className="font-semibold">Submission ID:</Label>
              <span>{submission.id}</span>
            </div>
            <div className="grid grid-cols-1 items-center gap-2">
              <Label className="font-semibold">User ID:</Label>
              <span>{submission.user_id || 'N/A'}</span>
            </div>
            <div className="grid grid-cols-1 items-center gap-2">
              <Label className="font-semibold">Name:</Label>
              <span>{submission.full_name}</span>
            </div>
            <div className="grid grid-cols-1 items-center gap-2">
              <Label className="font-semibold">WhatsApp Number:</Label>
              <span>{submission.phone_number}</span>
            </div>
            <div className="grid grid-cols-1 items-center gap-2">
              <Label className="font-semibold">Email:</Label>
              <span>{submission.email || 'N/A'}</span>
            </div>
            <div className="grid grid-cols-1 items-center gap-2">
              <Label className="font-semibold">Voucher Brand:</Label>
              <span>{submission.brand}</span>
            </div>
            <div className="grid grid-cols-1 items-center gap-2">
              <Label className="font-semibold">Amount:</Label>
              <span>₹{submission.gift_card_value.toFixed(2)}</span>
            </div>
            <div className="grid grid-cols-1 items-center gap-2">
              <Label className="font-semibold">Payout Amount (Calculated):</Label>
              <span>₹{displayedPayoutAmount.toFixed(2)}</span>
            </div>
            <div className="grid grid-cols-1 items-center gap-2">
              <Label className="font-semibold">Voucher Code:</Label>
              <span>{submission.voucher_code}</span>
            </div>
            {submission.pin && (
              <div className="grid grid-cols-1 items-center gap-2">
                <Label className="font-semibold">Voucher PIN:</Label>
                <span>{submission.pin}</span>
              </div>
            )}
            <div className="grid grid-cols-1 items-center gap-2">
              <Label className="font-semibold">Expiry Date:</Label>
                <span>{format(submission.expiry_date, 'dd/MM/yyyy')}</span>
            </div>
            {submission.additional_info && (
              <div className="grid grid-cols-1 items-start gap-2">
                <Label className="font-semibold">Additional Details:</Label>
                <span className="break-words">{submission.additional_info}</span>
              </div>
            )}
            <div className="grid grid-cols-1 items-center gap-2">
              <Label className="font-semibold">Payment Method:</Label>
              <span>{submission.payment_method}</span>
            </div>
            {submission.payment_method === 'UPI' && submission.upi_id && (
              <div className="grid grid-cols-1 items-center gap-2">
                <Label className="font-semibold">UPI ID:</Label>
                <span>{submission.upi_id}</span>
              </div>
            )}
            {submission.payment_method === 'Bank Transfer' && (
              <>
                {submission.bank_name && (
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label className="font-semibold">Bank Name:</Label>
                    <span>{submission.bank_name}</span>
                  </div>
                )}
                {submission.bank_account_number && (
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label className="font-semibold">Bank Account No.:</Label>
                    <span>{submission.bank_account_number}</span>
                  </div>
                )}
                {submission.ifsc_code && (
                  <div className="grid grid-cols-1 items-center gap-2">
                    <Label className="font-semibold">IFSC Code:</Label>
                    <span>{submission.ifsc_code}</span>
                  </div>
                )}
              </>
            )}
            <div className="grid grid-cols-1 items-center gap-2">
              <Label className="font-semibold">Current Status:</Label>
              <span>{getStatusEmoji(submission)}</span>
            </div>
            {submission.status === 'approved' && ( // Only show sub-status if actually approved
              <>
                <div className="grid grid-cols-1 items-center gap-2">
                  <Label className="font-semibold">Sub-Status:</Label>
                  <span>{submission.sub_status || 'N/A'}</span>
                </div>
              </>
            )}
            {submission.status === 'rejected' && (
              <div className="grid grid-cols-1 items-center gap-2">
                <Label className="font-semibold">Reject Reason:</Label>
                <span>{submission.reject_reason || 'N/A'}</span>
              </div>
            )}
            <div className="grid grid-cols-1 items-center gap-2">
              <Label className="font-semibold">Payment Status:</Label>
              <span>{getPaymentStatusText(submission.payment_status)}</span>
            </div>
            {submission.payment_status === 'payment_done' && submission.transaction_id && (
              <div className="grid grid-cols-1 items-center gap-2">
                <Label className="font-semibold">Transaction ID:</Label>
                <span>{submission.transaction_id}</span>
              </div>
            )}
            {submission.sell_batch_id && ( // Always show sell batch ID if present
              <div className="grid grid-cols-1 items-center gap-2">
                <Label className="font-semibold">Sell Batch ID:</Label>
                <span>{submission.sell_batch_id}</span>
              </div>
            )}
            <div className="grid grid-cols-1 items-center gap-2">
              <Label className="font-semibold">Submission Date:</Label>
              <span>{format(submission.created_at, 'dd/MM/yyyy HH:mm')}</span>
            </div>
            {submission.admin_notes && (
              <div className="grid grid-cols-1 items-start gap-2">
                <Label className="font-semibold">Admin Notes:</Label>
                <span className="break-words">{submission.admin_notes}</span>
              </div>
            )}
          </div>
        )}
        <SheetFooter className="flex flex-col sm:flex-row gap-2 mt-6">
          <Button variant="outline" onClick={handleCopyAllDetails} className="w-full sm:w-auto">
            <Copy className="mr-2 h-4 w-4" /> Copy All Details
          </Button>
          <Button variant="outline" onClick={handleCopySummary} className="w-full sm:w-auto">
            <Copy className="mr-2 h-4 w-4" /> Copy Summary
          </Button>
          <Button onClick={handleShareOnWhatsApp} className="w-full sm:w-auto bg-green-500 hover:bg-green-600 text-white">
            <FaWhatsapp className="mr-2 h-4 w-4" /> Share on WhatsApp
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};

export default DashboardSubmissionDetails;