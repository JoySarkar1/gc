import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { VoucherSubmission, useVoucherSubmissions } from '@/hooks/useVoucherSubmissions';
import { toast } from 'sonner';

interface DashboardUpdateStatusDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  submissionIds: string[];
  onSuccess: () => void;
  preselectedStatus?: VoucherSubmission['status']; // New prop
}

const formSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected'], { // 'sold' removed from here
    required_error: "Status is required.",
  }),
  sub_status: z.enum(['Amount Match', 'Amount Mismatch']).optional().nullable(),
  actual_balance: z.coerce.number().min(1, { message: "Actual balance must be at least 1." }).optional().nullable(),
  reject_reason: z.enum(['Invalid', 'Already Claimed', 'Expired', 'Other']).optional().nullable(),
  admin_notes: z.string().max(500, { message: "Admin notes cannot exceed 500 characters." }).optional().nullable(),
  payment_status: z.enum(['pending_payment', 'payment_done']).optional().nullable(),
  transaction_id: z.string().optional().nullable(), // New: transaction_id field
}).superRefine((data, ctx) => {
  if (data.status === 'approved') {
    if (!data.sub_status) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Sub-status is required for approved submissions.",
        path: ["sub_status"],
      });
    }
    if (data.sub_status === 'Amount Mismatch' && (!data.actual_balance || data.actual_balance <= 0)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Actual balance is required for 'Amount Mismatch'.",
        path: ["actual_balance"],
      });
    }
    // New: Conditional validation for transaction_id
    if (data.payment_status === 'payment_done') {
      if (!data.transaction_id || data.transaction_id.trim() === "") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Transaction ID (UTR/Ref No.) is required when payment is done.",
          path: ["transaction_id"],
        });
      }
    }
  } else if (data.status === 'rejected') {
    if (!data.reject_reason) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Reject reason is required for rejected submissions.",
        path: ["reject_reason"],
      });
    }
  }
});

type UpdateStatusFormValues = z.infer<typeof formSchema>;

const DashboardUpdateStatusDialog: React.FC<DashboardUpdateStatusDialogProps> = ({
  isOpen,
  onOpenChange,
  submissionIds,
  onSuccess,
  preselectedStatus, // Destructure new prop
}) => {
  const { updateSubmissionsStatus, fetchSubmissionById } = useVoucherSubmissions();
  const [isMobile, setIsMobile] = useState(false);
  const [initialSubmission, setInitialSubmission] = useState<VoucherSubmission | null>(null);

  const form = useForm<UpdateStatusFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      status: 'pending',
      sub_status: null,
      actual_balance: null,
      reject_reason: null,
      admin_notes: null,
      payment_status: 'pending_payment',
      transaction_id: null, // Initialize new field
    },
  });

  const { watch, setValue, reset } = form;
  const currentStatus = watch('status');
  const currentSubStatus = watch('sub_status');
  const currentPaymentStatus = watch('payment_status'); // Watch payment status

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (isOpen && submissionIds.length === 1) {
      // Fetch the single submission to pre-fill form
      fetchSubmissionById(submissionIds[0]).then(sub => {
        if (sub) {
          setInitialSubmission(sub);
          reset({
            status: preselectedStatus || sub.status, // Use preselectedStatus if available, otherwise submission's current status
            sub_status: sub.sub_status || null,
            actual_balance: sub.gift_card_value || null, // Use gift_card_value as actual_balance for pre-fill
            reject_reason: sub.reject_reason || null,
            admin_notes: sub.admin_notes || null,
            payment_status: sub.payment_status || 'pending_payment',
            transaction_id: sub.transaction_id || null, // Pre-fill transaction_id
          });
        }
      });
    } else if (isOpen && submissionIds.length > 1) {
      // For bulk updates, reset to default or a sensible bulk default
      reset({
        status: preselectedStatus || 'pending', // Use preselectedStatus if available, otherwise default to 'pending'
        sub_status: null,
        actual_balance: null,
        reject_reason: null,
        admin_notes: null,
        payment_status: 'pending_payment',
        transaction_id: null, // Reset transaction_id for bulk updates
      });
      setInitialSubmission(null);
    } else if (!isOpen) {
      reset(); // Reset form when dialog closes
      setInitialSubmission(null);
      // Clear preselectedStatus when dialog closes
      // This is handled by the parent component (DashboardSubmissionsTable)
    }
  }, [isOpen, submissionIds, fetchSubmissionById, reset, preselectedStatus]); // Add preselectedStatus to dependencies

  const onSubmit = async (values: UpdateStatusFormValues) => {
    try {
      await updateSubmissionsStatus(
        submissionIds,
        values.status,
        values.sub_status,
        values.actual_balance,
        values.reject_reason,
        values.admin_notes,
        values.payment_status,
        values.transaction_id // Pass transaction_id
      );
      toast.success(`Successfully updated status for ${submissionIds.length} submission(s).`);
      onSuccess();
      onOpenChange(false);
    } catch (error) {
      console.error("Error updating submission status:", error);
      toast.error("Failed to update submission status.");
    }
  };

  const DialogComponent = isMobile ? Drawer : Dialog;
  const DialogContentComponent = isMobile ? DrawerContent : DialogContent;
  const DialogHeaderComponent = isMobile ? DrawerHeader : DialogHeader;
  const DialogTitleComponent = isMobile ? DrawerTitle : DialogTitle;
  const DialogDescriptionComponent = isMobile ? DrawerDescription : DialogDescription;
  const DialogFooterComponent = isMobile ? DrawerFooter : DialogFooter;

  return (
    <DialogComponent open={isOpen} onOpenChange={onOpenChange}>
      <DialogContentComponent className="sm:max-w-[425px]">
        <DialogHeaderComponent>
          <DialogTitleComponent>Update Submission Status</DialogTitleComponent>
          <DialogDescriptionComponent>
            {submissionIds.length === 1
              ? `Update status for submission ID: ${submissionIds[0]}`
              : `Update status for ${submissionIds.length} selected submissions.`}
          </DialogDescriptionComponent>
        </DialogHeaderComponent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4">
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={(value: VoucherSubmission['status']) => {
                    field.onChange(value);
                    // Reset conditional fields when status changes
                    setValue('sub_status', null);
                    setValue('actual_balance', null);
                    setValue('reject_reason', null);
                    setValue('payment_status', 'pending_payment'); // Reset payment status on status change
                    setValue('transaction_id', null); // Reset transaction_id on status change
                  }} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {currentStatus === 'approved' && (
              <>
                <FormField
                  control={form.control}
                  name="sub_status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sub-Status</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value || ''}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select sub-status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Amount Match">Amount Match</SelectItem>
                          <SelectItem value="Amount Mismatch">Amount Mismatch</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {currentSubStatus === 'Amount Mismatch' && (
                  <FormField
                    control={form.control}
                    name="actual_balance"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Actual Balance (₹)</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="Enter actual balance" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                <FormField
                  control={form.control}
                  name="payment_status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Payment Status</FormLabel>
                      <Select onValueChange={(value: VoucherSubmission['payment_status']) => {
                        field.onChange(value);
                        if (value !== 'payment_done') {
                          setValue('transaction_id', null); // Clear transaction_id if not 'payment_done'
                        }
                      }} value={field.value || ''}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select payment status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="pending_payment">Pending Payment</SelectItem>
                          <SelectItem value="payment_done">Payment Done</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {currentPaymentStatus === 'payment_done' && (
                  <FormField
                    control={form.control}
                    name="transaction_id"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Transaction ID (UTR/Ref No.) <span className="text-red-500">*</span></FormLabel>
                        <FormControl>
                          <Input placeholder="Enter UTR or Transaction ID" {...field} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </>
            )}

            {currentStatus === 'rejected' && (
              <FormField
                control={form.control}
                name="reject_reason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reject Reason</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || ''}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select reason" />
                        </SelectTrigger>
                      </FormControl>
                    <SelectContent>
                        <SelectItem value="Invalid">Invalid</SelectItem>
                        <SelectItem value="Already Claimed">Already Claimed</SelectItem>
                        <SelectItem value="Expired">Expired</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="admin_notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Admin Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Add internal notes for this submission"
                      className="resize-y min-h-[80px]"
                      {...field}
                      value={field.value || ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooterComponent>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Updating...' : 'Update Status'}
              </Button>
            </DialogFooterComponent>
          </form>
        </Form>
      </DialogContentComponent>
    </DialogComponent>
  );
};

export default DashboardUpdateStatusDialog;