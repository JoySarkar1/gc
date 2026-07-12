"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useForm, FormProvider, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { useSupabase } from '@/components/SessionContextProvider';
import { useVoucherSubmissions } from '@/hooks/useVoucherSubmissions';
import { bulkFormSchema, BulkVoucherFormValues } from './bulkform/BulkFormSchema';
import VoucherBlock from './bulkform/VoucherBlock';
import BulkPayoutDisplay from './bulkform/BulkPayoutDisplay';
import PaymentDetailsFields from './giftcardform/PaymentDetailsFields';
import PersonalDetailsFields from './giftcardform/PersonalDetailsFields';
import { toast } from 'sonner';
import { PlusCircle, Send, ShieldCheck, Receipt, IndianRupee, LogIn, User, Ticket, CreditCard, UserCheck, Mail, Phone, Lock, ArrowRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Link } from 'react-router-dom';
import SubmissionSuccessDialog from './SubmissionSuccessDialog';
import TurnstileWidget from './TurnstileWidget';
import { Badge } from '@/components/ui/badge';
import { brandCharges } from './giftcardform/formSchema.tsx';

const BulkGiftCardForm = () => {
  const { session, userProfile, supabase } = useSupabase();
  const { loading: isSubmittingHook } = useVoucherSubmissions('today', false);
  
  const [isSuccessDialogOpen, setIsSuccessDialogOpen] = useState(false);
  const [isLoginPromptOpen, setIsLoginPromptOpen] = useState(false);
  const [submittedData, setSubmittedData] = useState<{ id: string; brand: string; value: number; payout: number; } | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formMethods = useForm<BulkVoucherFormValues>({
    resolver: zodResolver(bulkFormSchema),
    defaultValues: {
      full_name: "",
      phone_number: "",
      email: "",
      vouchers: [{ brand: undefined as any, gift_card_value: undefined as any, voucher_code: "", pin: "", expiry_date: undefined as any }],
      payment_method: "UPI",
      upi_id: "",
      bank_account_number: "",
      ifsc_code: "",
      bank_name: "",
      company_name: "",
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: formMethods.control,
    name: "vouchers",
  });

  const watchedVouchers = formMethods.watch("vouchers");
  const totalValue = useMemo(() => {
    return watchedVouchers.reduce((sum, v) => sum + (Number(v.gift_card_value) || 0), 0);
  }, [watchedVouchers]);

  useEffect(() => {
    if (session && userProfile) {
      formMethods.setValue("full_name", userProfile.full_name || "");
      formMethods.setValue("phone_number", userProfile.phone_number || "");
      formMethods.setValue("email", userProfile.email || "");
    }
  }, [session, userProfile, formMethods]);

  const handleCopyPrevious = (index: number) => {
    const prev = formMethods.getValues(`vouchers.${index - 1}`);
    if (prev) {
      formMethods.setValue(`vouchers.${index}.brand`, prev.brand);
      formMethods.setValue(`vouchers.${index}.gift_card_value`, prev.gift_card_value);
      formMethods.setValue(`vouchers.${index}.expiry_date`, prev.expiry_date);
      toast.info(`Copied from #${index}`);
    }
  };

  const onSubmit = async (values: BulkVoucherFormValues) => {
    if (!session) {
      setIsLoginPromptOpen(true);
      return;
    }

    if (!turnstileToken) {
      toast.error("Complete security check.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      const response = await fetch("/api/submit-bulk", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": currentSession ? `Bearer ${currentSession.access_token}` : ""
        },
        body: JSON.stringify({
          ...values,
          full_name: userProfile?.full_name || values.full_name,
          phone_number: userProfile?.phone_number || values.phone_number,
          email: userProfile?.email || values.email,
          user_id: session.user.id,
          ts: Date.now(),
          turnstileToken,
        }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Submission failed");

      // Calculate total payout for the batch
      let totalPayout = 0;
      values.vouchers.forEach(v => {
        const chargePercentage = brandCharges[v.brand];
        if (chargePercentage !== undefined) {
          totalPayout += (Number(v.gift_card_value) * (1 - chargePercentage));
        }
      });
      
      // Apply extra ₹5 charge to the total if batch payout is below ₹100
      if (totalPayout > 0 && totalPayout < 100) {
        totalPayout = Math.max(0, totalPayout - 5);
      }

      setSubmittedData({
        id: result.batchId || "BULK",
        brand: `${values.vouchers.length} Vouchers`,
        value: totalValue,
        payout: totalPayout
      });

      formMethods.reset({
        ...formMethods.getValues(),
        vouchers: [{ brand: undefined as any, gift_card_value: undefined as any, voucher_code: "", pin: "", expiry_date: undefined as any }],
      });
      
      setIsSuccessDialogOpen(true);
      setTurnstileToken(null);
    } catch (error: any) {
      toast.error('Error', { description: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const LoginPromptContent = (
    <div className="p-6 text-center">
      <LogIn className="mx-auto h-10 w-10 text-primary mb-4" />
      <h2 className="text-xl font-black text-slate-900">Login Required</h2>
      <div className="mt-6 flex flex-col gap-2">
        <Button asChild className="h-12 rounded-xl bg-primary font-black">
          <Link to="/login">Sign In</Link>
        </Button>
        <Button asChild variant="ghost" className="h-12 rounded-xl font-bold">
          <Link to="/signup">Create Account</Link>
        </Button>
      </div>
    </div>
  );

  return (
    <div className="container mx-auto px-2 md:px-12 max-w-4xl py-4 md:py-12">
      <Card className="shadow-xl border-none rounded-3xl overflow-hidden bg-white">
        <CardHeader className="text-center pt-8 pb-4 px-4">
          <CardTitle className="text-2xl md:text-4xl font-black text-slate-900 uppercase tracking-tight">
            Bulk <span className="text-primary">Sell</span>
          </CardTitle>
        </CardHeader>
        
        <CardContent className="p-4 md:p-10">
          <FormProvider {...formMethods}>
            <Form {...formMethods}>
              <form onSubmit={formMethods.handleSubmit(onSubmit)} className="space-y-8">
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-primary" />
                      <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Personal Details</h3>
                    </div>
                    {session && (
                      <Badge variant="outline" className="bg-green-50 text-green-600 border-green-100 text-[8px] font-black uppercase tracking-widest gap-1">
                        <Lock className="h-2.5 w-2.5" /> Verified Profile
                      </Badge>
                    )}
                  </div>
                  {session ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100 relative overflow-hidden">
                      <div className="space-y-3 relative z-10">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white rounded-lg shadow-sm"><UserCheck className="h-4 w-4 text-primary" /></div>
                          <div>
                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Full Name</p>
                            <p className="text-sm font-bold text-slate-900">{userProfile?.full_name}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white rounded-lg shadow-sm"><Mail className="h-4 w-4 text-primary" /></div>
                          <div>
                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Email Address</p>
                            <p className="text-sm font-bold text-slate-900 truncate max-w-[200px]">{userProfile?.email}</p>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-3 relative z-10">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white rounded-lg shadow-sm"><Phone className="h-4 w-4 text-primary" /></div>
                          <div>
                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">WhatsApp Number</p>
                            <p className="text-sm font-bold text-slate-900">{userProfile?.phone_number}</p>
                          </div>
                        </div>
                      </div>
                      <input type="hidden" {...formMethods.register("full_name")} />
                      <input type="hidden" {...formMethods.register("phone_number")} />
                      <input type="hidden" {...formMethods.register("email")} />
                    </div>
                  ) : (
                    <PersonalDetailsFields control={formMethods.control} />
                  )}
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
                    <Ticket className="h-4 w-4 text-primary" />
                    <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Voucher Details</h3>
                  </div>
                  
                  <div className="space-y-4">
                    {fields.map((field, index) => (
                      <VoucherBlock 
                        key={field.id} 
                        index={index} 
                        onRemove={remove} 
                        onCopyPrevious={handleCopyPrevious}
                      />
                    ))}
                  </div>

                  <Button 
                    type="button" 
                    variant="outline" 
                    className="w-full h-12 rounded-xl border-2 border-dashed border-slate-200 text-slate-500 font-black hover:border-primary hover:text-primary transition-all gap-2 text-xs"
                    onClick={() => append({ brand: undefined as any, gift_card_value: undefined as any, voucher_code: "", pin: "", expiry_date: undefined as any })}
                  >
                    <PlusCircle className="h-4 w-4" /> ADD VOUCHER
                  </Button>
                </div>

                <BulkPayoutDisplay />

                <div className="space-y-4">
                  <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
                    <CreditCard className="h-4 w-4 text-primary" />
                    <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Payment Method</h3>
                  </div>
                  <PaymentDetailsFields control={formMethods.control} />
                </div>

                <div className="space-y-6 pt-4 border-t border-slate-100">
                  <TurnstileWidget onVerify={setTurnstileToken} />
                  
                  <Button 
                    type="submit" 
                    className="w-full h-14 rounded-xl bg-primary-bright hover:bg-primary-bright-hover text-white font-black text-lg shadow-lg transition-all active:scale-[0.98]" 
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Processing..." : "SUBMIT BATCH"}
                  </Button>

                  <div className="flex items-center justify-center gap-2 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                    <ShieldCheck className="h-3 w-3 text-green-500" />
                    <span>Secure Processing</span>
                  </div>
                </div>

                <div className="absolute left-0 top-0 w-0 h-0 overflow-hidden opacity-0 pointer-events-none">
                  <Input type="text" {...formMethods.register("company_name")} tabIndex={-1} autoComplete="off" />
                </div>
              </form>
            </Form>
          </FormProvider>
        </CardContent>
      </Card>

      <SubmissionSuccessDialog 
        isOpen={isSuccessDialogOpen} 
        onClose={() => setIsSuccessDialogOpen(false)} 
        isMobile={window.innerWidth < 768}
        submittedData={submittedData}
      />

      {isLoginPromptOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <Card className="w-full max-w-xs rounded-3xl overflow-hidden bg-white shadow-2xl">
            {LoginPromptContent}
          </Card>
        </div>
      )}
    </div>
  );
};

export default BulkGiftCardForm;