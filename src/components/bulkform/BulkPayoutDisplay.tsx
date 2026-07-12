"use client";

import React, { useMemo } from 'react';
import { useFormContext } from 'react-hook-form';
import { brandCharges } from '../giftcardform/formSchema.tsx';
import { TrendingUp, AlertCircle, Layers } from 'lucide-react';
import { BulkVoucherFormValues } from './BulkFormSchema';

const BulkPayoutDisplay: React.FC = () => {
  const { watch } = useFormContext<BulkVoucherFormValues>();
  const vouchers = watch("vouchers");

  const { totalValue, totalPayout, isExtraChargeApplied } = useMemo(() => {
    let valueSum = 0;
    let payoutSum = 0;

    vouchers.forEach(v => {
      const val = Number(v.gift_card_value);
      if (!isNaN(val) && val > 0 && v.brand) {
        valueSum += val;
        const chargePercentage = brandCharges[v.brand];
        if (chargePercentage !== undefined) {
          payoutSum += (val * (1 - chargePercentage));
        }
      }
    });

    let extraCharge = false;
    let finalPayout = payoutSum;

    if (payoutSum > 0 && payoutSum < 100) {
      finalPayout = Math.max(0, payoutSum - 5);
      extraCharge = true;
    }

    return { 
      totalValue: valueSum, 
      totalPayout: finalPayout, 
      isExtraChargeApplied: extraCharge 
    };
  }, [vouchers]);

  if (totalPayout <= 0) {
    return (
      <div className="rounded-2xl bg-slate-900 p-5 text-white shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[8px] font-black text-primary uppercase tracking-widest">Total Value</p>
            <p className="text-2xl font-black">₹{totalValue.toLocaleString()}</p>
          </div>
          <div className="text-right">
            <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Items</p>
            <p className="text-lg font-black">{vouchers.length}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-2xl bg-slate-900 p-5 md:p-8 text-white shadow-lg animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="absolute top-0 right-0 p-2 opacity-10">
          <Layers className="h-12 w-12 md:h-24 md:w-24" />
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <p className="text-[8px] font-black text-primary uppercase tracking-widest">Total Batch Payout</p>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl md:text-5xl font-black tracking-tighter">₹{totalPayout.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          </div>

          <div className="flex flex-col gap-1 text-[9px] md:text-xs font-bold text-slate-400">
            <div className="flex items-center justify-between md:justify-end gap-4">
              <span>Total Value:</span>
              <span className="text-white">₹{totalValue.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between md:justify-end gap-4">
              <span>Items:</span>
              <span className="text-white">{vouchers.length}</span>
            </div>
            <div className="flex items-center justify-between md:justify-end gap-4">
              <span>Total Deduction:</span>
              <span className="text-red-400">- ₹{(totalValue - totalPayout).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>
      </div>
      
      {isExtraChargeApplied && (
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-50 border border-orange-100 text-orange-700 animate-in fade-in slide-in-from-top-1 duration-300">
          <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
          <p className="text-[10px] font-bold uppercase tracking-tight">
            Extra ₹5 charge applied as total batch payout is below ₹100
          </p>
        </div>
      )}
    </div>
  );
};

export default BulkPayoutDisplay;