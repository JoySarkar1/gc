"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CalendarDays, CheckCircle, XCircle, Clock, Wallet, Banknote, IndianRupee, DollarSign, TrendingUp, TrendingDown, Target } from 'lucide-react';
import { MonthlySummary } from '@/hooks/useVoucherSubmissions';
import { format, startOfMonth } from 'date-fns';
import { cn } from '@/lib/utils';

interface DashboardMonthlyStatsProps {
  monthlySummary: MonthlySummary;
}

const DashboardMonthlyStats: React.FC<DashboardMonthlyStatsProps> = React.memo(({ monthlySummary }) => {
  const currentMonthName = format(startOfMonth(new Date()), 'MMMM yyyy');
  const isGrowthPositive = monthlySummary.monthlyGrowthVsLastMonth >= 0;

  return (
    <Card className="h-full shadow-sm border-slate-200 rounded-3xl overflow-hidden bg-white">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-6 pb-2">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-xl">
            <Target className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-xl font-black text-slate-800 tracking-tight">
            Monthly Performance
          </CardTitle>
        </div>
        <span className="text-xs font-black uppercase tracking-widest text-slate-400">{currentMonthName}</span>
      </CardHeader>
      <CardContent className="p-6 pt-4 space-y-6">
        {/* Growth Highlight */}
        <div className={cn(
          "rounded-2xl p-5 flex items-center justify-between border",
          isGrowthPositive ? "bg-green-50 border-green-100" : "bg-red-50 border-red-100"
        )}>
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-white rounded-lg shadow-sm">
              {isGrowthPositive ? <TrendingUp className="h-6 w-6 text-green-500" /> : <TrendingDown className="h-6 w-6 text-red-500" />}
            </div>
            <span className={cn("text-base font-bold uppercase tracking-wider", isGrowthPositive ? "text-green-700" : "text-red-700")}>
              Growth vs Last Month
            </span>
          </div>
          <span className={cn("text-3xl font-black", isGrowthPositive ? "text-green-600" : "text-red-600")}>
            {isGrowthPositive ? '+' : ''}{monthlySummary.monthlyGrowthVsLastMonth}%
          </span>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-1">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Total Profit</p>
            <p className="text-3xl font-black text-primary">₹{monthlySummary.monthlyProfit.toLocaleString()}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Total Value</p>
            <p className="text-3xl font-black text-slate-900">₹{monthlySummary.totalValue.toLocaleString()}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 pt-4 border-t border-slate-100">
          <div className="space-y-1">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Submissions</p>
            <p className="text-2xl font-black text-slate-900">{monthlySummary.totalCount}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Avg. Value</p>
            <p className="text-2xl font-black text-slate-900">
              ₹{(monthlySummary.totalCount > 0 ? monthlySummary.totalValue / monthlySummary.totalCount : 0).toFixed(0)}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100">
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50 border border-slate-100">
              <Wallet className="h-4 w-4 text-blue-500" />
              <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">UPI: {monthlySummary.monthlyUpiCount}</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50 border border-slate-100">
              <Banknote className="h-4 w-4 text-purple-500" />
              <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Bank: {monthlySummary.monthlyBankTransferCount}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
});

export default DashboardMonthlyStats;