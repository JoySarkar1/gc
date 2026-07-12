"use client";

import React, { useMemo } from 'react';
import { useFormContext } from 'react-hook-form';
import { brandCharges } from './formSchema.tsx';
import { TrendingUp, AlertCircle } from 'lucide-react';

const PayoutDisplay: React.FC = () => {
  const { watch } = useFormContext<any>();
  const selectedBrand = watch("brand");
  const enteredAmount = watch("gift_card_value");

  const { payoutAmount, isExtraChargeApplied } = useMemo(() => {
    if (selectedBrand && enteredAmount !== undefined && enteredAmount > 0) {
      const chargePercentage = brandCharges[selectedBrand];
      if (chargePercentage !== undefined) {
        const charge = enteredAmount * chargePercentage;
        let payout = enteredAmount - charge;
        let extraCharge = false;
        
        // Apply extra ₹5 charge if payout is less than ₹100
        if (payout > 0 && payout < 100) {
          payout = Math.max(0, payout - 5);
          extraCharge = true;
        }
        
        return { payoutAmount: payout, isExtraChargeApplied: extraCharge };
      }
    }
    return { payoutAmount: 0, isExtraChargeApplied: false };
  }, [selectedBrand, enteredAmount]);

  if (payoutAmount <= 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-2xl bg-slate-900 p-4 md:p-8 text-white shadow-lg animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="absolute top-0 right-0 p-2 opacity-10">
          <TrendingUp className="h-12 w-12 md:h-24 md:w-24" />
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-[8px] font-black text-primary uppercase tracking-widest">Payout</p>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl md:text-5xl font-black tracking-tighter">₹{payoutAmount.toLocaleString()}</span>
            </div>
          </div>

          <div className="flex flex-col gap-1 text-[9px] md:text-xs font-bold text-slate-400">
            <div className="flex items-center justify-between md:justify-end gap-4">
              <span>Value:</span>
              <span className="text-white">₹{Number(enteredAmount).toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between md:justify-end gap-4">
              <span>Total Deduction:</span>
              <span className="text-red-400">- ₹{(Number(enteredAmount) - payoutAmount).toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
      
      {isExtraChargeApplied && (
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-50 border border-orange-100 text-orange-700 animate-in fade-in slide-in-from-top-1 duration-300">
          <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
          <p className="text-[10px] font-bold uppercase tracking-tight">
            Extra ₹5 charge applied as payout is below ₹100
          </p>
        </div>
      )}
    </div>
  );
};

export default PayoutDisplay;