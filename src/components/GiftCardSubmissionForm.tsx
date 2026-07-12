"use client";

import React, { useState, useEffect } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { useSupabase } from '@/components/SessionContextProvider';
import { useVoucherSubmissions } from '@/hooks/useVoucherSubmissions';
import { formSchema, VoucherFormValues } from './giftcardform/formSchema.tsx';
import VoucherDetailsFields from './giftcardform/VoucherDetailsFields';
import PayoutDisplay from './giftcardform/PayoutDisplay';
import PaymentDetailsFields from './giftcardform/PaymentDetailsFields';
import PersonalDetailsFields from './giftcardform/PersonalDetailsFields';
import { toast } from 'sonner';
import { LogIn, Ticket, CreditCard, UserCheck, User, ShieldCheck, Mail, Phone, Lock, ArrowRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Link } from 'react-router-dom';
import SubmissionSuccessDialog from './SubmissionSuccessDialog';
import { calculatePayoutAmount } from '@/utils/submissionUtils';
import { Badge } from '@/components/ui/badge';
import TurnstileWidget from './TurnstileWidget';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerFooter } from '@/components/ui/drawer';

const GiftCardSubmissionForm = () => {
  const { session, userProfile } = useSupabase();
  const { submitVoucher, loading: isSubmittingHook } = useVoucherSubmissions('today', false);
  
  const [isSuccessDialogOpen, setIsSuccessDialogOpen] = useState(false);
  const [isLoginPromptOpen, setIsLoginPromptOpen] = useState(false); 
  const [submittedData, setSubmittedData] = useState<{ id: string; brand: string; value: number; payout: number; } | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const formMethods = useForm<VoucherFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      full_name: "",
      phone_number: "",
      email: "",
      brand: undefined,
      gift_card_value: undefined,
      voucher_code: "",
      pin: "",
      expiry_date: undefined,
      additional_info: "",
      payment_method: "UPI",
      upi_id: "",
      bank_account_number: "",
      ifsc_code: "",
      bank_name: "",
      company_name: "",
    },
  });

  useEffect(() => {
    if (session && userProfile) {
      formMethods.setValue("full_name", userProfile.full_name || "");
      formMethods.setValue("phone_number", userProfile.phone_number || "");
      formMethods.setValue("email", userProfile.email || "");
    }
  }, [session, userProfile, formMethods]);

  const onSubmit = async (values: VoucherFormValues) => {
    if (!session) {
      setIsLoginPromptOpen(true);
      return;
    }

    if (!turnstileToken) {
      toast.error("Please complete the security check.");
      return;
    }

    const payload = {
      ...values,
      full_name: userProfile?.full_name || values.full_name,
      phone_number: userProfile?.phone_number || values.phone_number,
      email: userProfile?.email || values.email,
      user_id: session.user.id,
      ts: Date.now(),
      turnstileToken: turnstileToken,
    };
    
    try {
      const result = await submitVoucher(payload);
      const payout = calculatePayoutAmount({ ...values, gift_card_value: Number(values.gift_card_value) } as any);

      setSubmittedData({
        id: result.id,
        brand: values.brand,
        value: Number(values.gift_card_value),
        payout: payout
      });

      formMethods.reset({
        ...formMethods.getValues(),
        brand: undefined,
        gift_card_value: undefined,
        voucher_code: "",
        pin: "",
        expiry_date: undefined,
        additional_info: "",
      });
      
      setIsSuccessDialogOpen(true);
      setTurnstileToken(null);

    } catch (error: any) {
      toast.error('Submission failed', { description: error.message });
    }
  };

  return (
    <>
      <section id="gift-card-form" className="py-6 md:py-16 bg-slate-50">
        <div className="container mx-auto px-4 md:px-12 max-w-3xl">
          <Card className="shadow-2xl border-none rounded-[2rem] md:rounded-[3rem] overflow-hidden bg-white">
            <CardHeader className="text-center pt-10 pb-6 px-6">
              <CardTitle className="text-3xl md:text-5xl font-black text-slate-900 uppercase tracking-tight leading-none">
                Sell <span className="text-primary">Voucher</span>
              </CardTitle>
              <p className="text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-[0.3em] mt-2">Instant Cash Conversion</p>
            </CardHeader>
            
            <CardContent className="p-6 md:p-12">
              <FormProvider {...formMethods}>
                <Form {...formMethods}>
                  <form onSubmit={formMethods.handleSubmit(onSubmit)} className="space-y-10">
                    
                    {/* Personal Details Section */}
                    <div className="space-y-5">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <div className="flex items-center gap-2.5">
                          <div className="p-1.5 bg-primary/10 rounded-lg">
                            <User className="h-4 w-4 text-primary" />
                          </div>
                          <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Personal Details</h3>
                        </div>
                        {session && (
                          <Badge variant="outline" className="bg-green-50 text-green-600 border-green-100 text-[9px] font-black uppercase tracking-widest gap-1.5 px-2.5 py-1">
                            <Lock className="h-3 w-3" /> Verified
                          </Badge>
                        )}
                      </div>
                      
                      {session ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5 rounded-2xl bg-slate-50 border border-slate-100 relative overflow-hidden">
                          <div className="space-y-4 relative z-10">
                            <div className="flex items-center gap-4">
                              <div className="p-2.5 bg-white rounded-xl shadow-sm border border-slate-100"><UserCheck className="h-5 w-5 text-primary" /></div>
                              <div>
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Full Name</p>
                                <p className="text-sm font-black text-slate-900">{userProfile?.full_name}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="p-2.5 bg-white rounded-xl shadow-sm border border-slate-100"><Mail className="h-5 w-5 text-primary" /></div>
                              <div>
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Email Address</p>
                                <p className="text-sm font-black text-slate-900 truncate max-w-[180px] sm:max-w-none">{userProfile?.email}</p>
                              </div>
                            </div>
                          </div>
                          <div className="space-y-4 relative z-10">
                            <div className="flex items-center gap-4">
                              <div className="p-2.5 bg-white rounded-xl shadow-sm border border-slate-100"><Phone className="h-5 w-5 text-primary" /></div>
                              <div>
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">WhatsApp Number</p>
                                <p className="text-sm font-black text-slate-900">{userProfile?.phone_number}</p>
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

                    {/* Voucher Details Section */}
                    <div className="space-y-5">
                      <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
                        <div className="p-1.5 bg-primary/10 rounded-lg">
                          <Ticket className="h-4 w-4 text-primary" />
                        </div>
                        <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Voucher Details</h3>
                      </div>
                      <VoucherDetailsFields control={formMethods.control} />
                      <PayoutDisplay />
                    </div>

                    {/* Payment Method Section */}
                    <div className="space-y-5">
                      <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
                        <div className="p-1.5 bg-primary/10 rounded-lg">
                          <CreditCard className="h-4 w-4 text-primary" />
                        </div>
                        <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Payment Method</h3>
                      </div>
                      <PaymentDetailsFields control={formMethods.control} />
                    </div>

                    <div className="absolute left-0 top-0 w-0 h-0 overflow-hidden opacity-0 pointer-events-none">
                      <Input type="text" {...formMethods.register("company_name")} tabIndex={-1} autoComplete="off" />
                    </div>

                    <div className="space-y-8 pt-6 border-t border-slate-100">
                      <TurnstileWidget onVerify={setTurnstileToken} />
                      
                      <div className="space-y-4">
                        <Button 
                          type="submit" 
                          className="w-full h-16 rounded-2xl bg-primary-bright hover:bg-primary-bright-hover text-white font-black text-xl shadow-xl shadow-primary/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3" 
                          disabled={formMethods.formState.isSubmitting || isSubmittingHook}
                        >
                          {formMethods.formState.isSubmitting || isSubmittingHook ? (
                            <div className="h-6 w-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                          ) : (
                            <>
                              SUBMIT VOUCHER <ArrowRight className="h-6 w-6" />
                            </>
                          )}
                        </Button>

                        <div className="flex items-center justify-center gap-2.5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                          <ShieldCheck className="h-5 w-5 text-green-500" />
                          <span>Bank-Grade Secure Processing</span>
                        </div>
                      </div>
                    </div>
                  </form>
                </Form>
              </FormProvider>
            </CardContent>
          </Card>
        </div>
      </section>

      <SubmissionSuccessDialog 
        isOpen={isSuccessDialogOpen} 
        onClose={() => setIsSuccessDialogOpen(false)} 
        isMobile={isMobile}
        submittedData={submittedData}
      />

      {/* Mobile-Optimized Login Prompt */}
      <Drawer open={isLoginPromptOpen} onOpenChange={setIsLoginPromptOpen}>
        <DrawerContent className="rounded-t-[32px] p-6">
          <DrawerHeader className="text-center space-y-4 pt-4">
            <div className="mx-auto w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center shadow-sm border border-primary/5">
              <LogIn className="h-10 w-10 text-primary" />
            </div>
            <div className="space-y-2">
              <DrawerTitle className="text-3xl font-black tracking-tight uppercase font-display">Login Required</DrawerTitle>
              <DrawerDescription className="text-slate-500 font-bold text-sm leading-relaxed px-4">
                Please sign in to your GC Bazar account to submit vouchers and receive instant payouts.
              </DrawerDescription>
            </div>
          </DrawerHeader>
          <DrawerFooter className="gap-3 pt-8 pb-10">
            <Button asChild className="h-14 rounded-2xl bg-primary text-white font-black text-base uppercase tracking-widest shadow-xl shadow-primary/20">
              <Link to="/login">Sign In Now</Link>
            </Button>
            <Button asChild variant="ghost" className="h-14 rounded-2xl text-slate-500 font-black text-base uppercase tracking-widest">
              <Link to="/signup">Create Free Account</Link>
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
};

export default GiftCardSubmissionForm;