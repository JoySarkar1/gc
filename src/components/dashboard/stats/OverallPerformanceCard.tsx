import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Globe, DollarSign, Package, XCircle } from 'lucide-react';
import { OverallSummary } from '@/hooks/useVoucherSubmissions';

interface OverallPerformanceCardProps {
  summary: OverallSummary;
}

const OverallPerformanceCard: React.FC<OverallPerformanceCardProps> = ({ summary }) => {
  return (
    <Card className="shadow-sm border-slate-200 hover:shadow-md transition-all duration-300 rounded-2xl overflow-hidden bg-white">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-5 pb-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Globe className="h-4 w-4 text-primary" />
          </div>
          <CardTitle className="text-sm font-black uppercase tracking-widest text-slate-800">
            Overall Performance
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="p-5 pt-4 space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Approved Value</p>
            <p className="text-xl font-black text-slate-900">₹{summary.totalValue.toLocaleString()}</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-primary uppercase tracking-widest">Total Net Profit</p>
            <p className="text-xl font-black text-primary">₹{summary.overallProfit.toLocaleString()}</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-50">
          <div className="flex items-center gap-2">
            <Package className="h-3.5 w-3.5 text-slate-400" />
            <span className="text-xs font-bold text-slate-500">{summary.totalCount} Submissions</span>
          </div>
          <div className="flex items-center gap-2">
            <XCircle className="h-3.5 w-3.5 text-red-400" />
            <span className="text-xs font-bold text-slate-500">{summary.overallRejectedCount} Rejections</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default OverallPerformanceCard;