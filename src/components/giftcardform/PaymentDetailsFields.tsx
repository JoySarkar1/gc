import React from 'react';
import { Control, useWatch } from 'react-hook-form';
import { Smartphone, Building2, Hash, CreditCard } from 'lucide-react';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface PaymentDetailsFieldsProps {
  control: Control<any>;
}

const PaymentDetailsFields: React.FC<PaymentDetailsFieldsProps> = ({ control }) => {
  const selectedPaymentMethod = useWatch({
    control,
    name: 'payment_method',
  });

  return (
    <div className="space-y-4 md:space-y-8">
      <FormField
        control={control}
        name="payment_method"
        render={({ field }) => (
          <FormItem className="space-y-2">
            <div className="grid grid-cols-2 gap-2 md:gap-4">
              <button
                type="button"
                onClick={() => field.onChange('UPI')}
                className={cn(
                  "flex flex-col items-center justify-center p-3 md:p-6 rounded-xl border-2 transition-all gap-1 md:gap-3",
                  field.value === 'UPI' 
                    ? "border-primary bg-primary/5 text-primary shadow-sm" 
                    : "border-slate-100 bg-white text-slate-400 hover:border-slate-200"
                )}
              >
                <Smartphone className={cn("h-5 w-5 md:h-8 md:w-8", field.value === 'UPI' ? "text-primary" : "text-slate-300")} />
                <span className="text-[10px] md:text-sm font-black uppercase tracking-widest">UPI</span>
              </button>

              <button
                type="button"
                onClick={() => field.onChange('Bank Transfer')}
                className={cn(
                  "flex flex-col items-center justify-center p-3 md:p-6 rounded-xl border-2 transition-all gap-1 md:gap-3",
                  field.value === 'Bank Transfer' 
                    ? "border-primary bg-primary/5 text-primary shadow-sm" 
                    : "border-slate-100 bg-white text-slate-400 hover:border-slate-200"
                )}
              >
                <Building2 className={cn("h-5 w-5 md:h-8 md:w-8", field.value === 'Bank Transfer' ? "text-primary" : "text-slate-300")} />
                <span className="text-[10px] md:text-sm font-black uppercase tracking-widest">Bank</span>
              </button>
            </div>
            <FormMessage className="text-[9px]" />
          </FormItem>
        )}
      />

      <div className="animate-in fade-in slide-in-from-top-2 duration-300">
        {selectedPaymentMethod === "UPI" && (
          <FormField
            control={control}
            name="upi_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[9px] md:text-xs font-black uppercase tracking-widest text-slate-400">UPI ID</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                    <Input placeholder="yourname@bank" {...field} className="pl-9 h-10 md:h-12 rounded-lg md:rounded-xl border-slate-100 focus:ring-primary text-xs md:text-sm" value={field.value || ''} />
                  </div>
                </FormControl>
                <FormMessage className="text-[9px]" />
              </FormItem>
            )}
          />
        )}

        {selectedPaymentMethod === "Bank Transfer" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-6">
            <FormField
              control={control}
              name="bank_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[9px] md:text-xs font-black uppercase tracking-widest text-slate-400">Bank Name</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                      <Input placeholder="Bank Name" {...field} className="pl-9 h-10 md:h-12 rounded-lg md:rounded-xl border-slate-100 focus:ring-primary text-xs md:text-sm" value={field.value || ''} />
                    </div>
                  </FormControl>
                  <FormMessage className="text-[9px]" />
                </FormItem>
              )}
            />
            <FormField
              control={control}
              name="bank_account_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[9px] md:text-xs font-black uppercase tracking-widest text-slate-400">Account Number</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                      <Input placeholder="Account No" {...field} className="pl-9 h-10 md:h-12 rounded-lg md:rounded-xl border-slate-100 focus:ring-primary text-xs md:text-sm" value={field.value || ''} />
                    </div>
                  </FormControl>
                  <FormMessage className="text-[9px]" />
                </FormItem>
              )}
            />
            <FormField
              control={control}
              name="ifsc_code"
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel className="text-[9px] md:text-xs font-black uppercase tracking-widest text-slate-400">IFSC Code</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                      <Input placeholder="IFSC" {...field} className="pl-9 h-10 md:h-12 rounded-lg md:rounded-xl border-slate-100 focus:ring-primary uppercase text-xs md:text-sm" value={field.value || ''} />
                    </div>
                  </FormControl>
                  <FormMessage className="text-[9px]" />
                </FormItem>
              )}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentDetailsFields;