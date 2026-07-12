"use client";

import { format } from 'date-fns';
import { VoucherSubmission } from '@/hooks/useVoucherSubmissions';
import { calculatePayoutAmount as sharedCalculatePayoutAmount } from './payoutCalculator';

/**
 * Calculates the payout amount for a submission.
 * Logic: (Value - Brand Charge) - (Extra ₹5 if result < ₹100)
 */
export const calculatePayoutAmount = (submission: VoucherSubmission, skipExtraCharge = false): number => {
  return sharedCalculatePayoutAmount(submission.brand, submission.gift_card_value, skipExtraCharge);
};

/**
 * Formats a phone number for WhatsApp wa.me links.
 * Returns ONLY digits. If it's a 10-digit number, it prepends '91'.
 */
export const formatPhoneNumberForWhatsApp = (phoneNumber: string): string => {
  const digitsOnly = phoneNumber.replace(/\D/g, '');
  if (digitsOnly.length === 10) {
    return `91${digitsOnly}`;
  }
  return digitsOnly;
};

export const generateWhatsAppMessage = (sub: VoucherSubmission, payout: number): string => {
  const customerName = sub.full_name.split(' ')[0]; 
  const submissionId = sub.id;
  const brand = sub.brand;
  const declaredValue = sub.gift_card_value.toFixed(2); 
  const payoutValue = payout.toFixed(2); 
  const paymentMethod = sub.payment_method;
  const adminNotes = sub.admin_notes || ''; 
  const rejectReason = sub.reject_reason;
  const transactionId = sub.transaction_id || ''; 

  let message = `GC BAZAR - Submission Update`;

  if (sub.status === 'pending') {
    message += `\n\nDear ${customerName},\n\nYour gift card submission (ID: *${submissionId}*) for *${brand}* with a declared value of *₹${declaredValue}* has been successfully received and is currently under verification.`;
    if (adminNotes) {
      message += `\n\nAdmin Note: ${adminNotes}`;
    }
    message += `\n\nOur team is reviewing the details. We will notify you as soon as the verification process is complete. Thank you for choosing GC BAZAR.`;
  } else if (sub.status === 'approved') {
    if (sub.payment_status === 'payment_done') {
      message += `\n\nDear ${customerName},\n\nYour gift card submission (ID: *${submissionId}*) for *${brand}* has been approved, and your payment of *₹${payoutValue}* via *${paymentMethod}* has been successfully processed.`;
      if (transactionId) {
        message += `\nTransaction ID: *${transactionId}*`;
      }
      if (adminNotes) {
        message += `\n\nAdmin Note: ${adminNotes}`;
      }
      message += `\n\nPlease check your account for the credited amount. Thank you for choosing GC BAZAR.`;
    } else { 
      message += `\n\nDear ${customerName},\n\nYour gift card submission (ID: *${submissionId}*) for *${brand}* has been approved. You are eligible for a payout of *₹${payoutValue}* via *${paymentMethod}*.`;
      if (adminNotes) {
        message += `\n\nAdmin Note: ${adminNotes}`;
      }
      message += `\n\nYour payment is currently pending and will be processed shortly. We appreciate your business.`;
    }
  } else if (sub.status === 'rejected') {
    message += `\n\nDear ${customerName},\n\nRegarding your gift card submission (ID: *${submissionId}*) for *${brand}* with a declared value of *₹${declaredValue}*, we regret to inform you that it has been rejected.`;
    if (rejectReason) {
      message += `\n\nReason for Rejection: ${rejectReason}.`;
    }
    if (adminNotes) {
      message += `\n\nAdmin Note: ${adminNotes}`;
    }
    message += `\n\nIf you have any questions or require further clarification, please do not hesitate to contact our support team. Thank you for your understanding.`;
  }

  return message.trim();
};

/**
 * Generates a WhatsApp message for a bulk sell action.
 */
export const generateSellWhatsAppMessage = (submissions: VoucherSubmission[], sellBatchId: string, totalValue: number): string => {
  let message = "GC BAZAR - Bulk Sell Details:\n\n";
  message += `SELL ID: *${sellBatchId}*\n`;
  message += `TOTAL: *₹${totalValue.toFixed(2)}*\n\n`;

  submissions.forEach((sub, index) => {
    const pinPart = sub.pin ? `:${sub.pin}` : '';
    message += `${index + 1}. ${sub.id} - ${sub.voucher_code}${pinPart} ₹${sub.gift_card_value.toFixed(2)}\n`;
  });

  return message.trim();
};