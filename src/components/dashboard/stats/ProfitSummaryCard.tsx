import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, TrendingUp } from 'lucide-react';

interface ProfitSummaryCardProps {
  totalProfit: number;
  netMargin: number;
}

const ProfitSummaryCard: React.FC<ProfitSummaryCardProps> = ({ totalProfit, netMargin }) => {
  return (
    <Card className="shadow-lg border-2 border-green-100 hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-green-50/50 to-white">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-2">
        <CardTitle className="text-sm font-black uppercase tracking-widest text-green-700 flex items-center gap-2">
          <DollarSign className="h-4 w-4" /> Net Profit
        </CardTitle>
        <div className="p-1.5 bg-green-100 rounded-lg">
          <TrendingUp className="h-4 w-4 text-green-600" />
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="flex flex-col">
          <span className="text-3xl font-black text-slate-900">
            ₹{totalProfit.toLocaleString()}
          </span>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-0.5 rounded-full">
              {netMargin.toFixed(1)}% Margin
            </span>
            <span className="text-[10px] font-medium text-slate-400 uppercase tracking-tighter">
              Efficiency Score
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProfitSummaryCard;