import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertOctagon, TrendingDown } from 'lucide-react';

interface RejectionLossCardProps {
  lossValue: number;
  rejectionCount: number;
}

const RejectionLossCard: React.FC<RejectionLossCardProps> = ({ lossValue, rejectionCount }) => {
  return (
    <Card className="shadow-lg border-2 border-red-100 hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-red-50/50 to-white">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-2">
        <CardTitle className="text-sm font-black uppercase tracking-widest text-red-700 flex items-center gap-2">
          <AlertOctagon className="h-4 w-4" /> Rejection Loss
        </CardTitle>
        <div className="p-1.5 bg-red-100 rounded-lg">
          <TrendingDown className="h-4 w-4 text-red-600" />
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="flex flex-col">
          <span className="text-3xl font-black text-slate-900">
            ₹{lossValue.toLocaleString()}
          </span>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded-full">
              {rejectionCount} Vouchers
            </span>
            <span className="text-[10px] font-medium text-slate-400 uppercase tracking-tighter">
              Potential Leakage
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default RejectionLossCard;