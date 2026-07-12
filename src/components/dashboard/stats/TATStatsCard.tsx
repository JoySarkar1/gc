import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Timer, Zap, Clock, AlertCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface TATStatsCardProps {
  averageApprovalTime: string;
  buckets: { [key: string]: number };
  fastestApprovalTime?: string;
  slowestApprovalTime?: string;
}

const TATStatsCard: React.FC<TATStatsCardProps> = ({ averageApprovalTime, buckets }) => {
  const total = Object.values(buckets).reduce((a, b) => a + b, 0);
  
  const getBucketColor = (label: string) => {
    if (label.includes('< 2')) return 'bg-green-500';
    if (label.includes('2-10')) return 'bg-blue-500';
    if (label.includes('10-60')) return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <Card className="shadow-lg border-2 border-blue-100 hover:shadow-xl transition-all duration-300 bg-white">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-6 pb-2">
        <CardTitle className="text-base font-black uppercase tracking-widest text-blue-700 flex items-center gap-2">
          <Timer className="h-5 w-5" /> Ops Speed (TAT)
        </CardTitle>
        <span className="text-sm font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-lg">
          Avg: {averageApprovalTime}
        </span>
      </CardHeader>
      <CardContent className="p-6 pt-4 space-y-5">
        <div className="grid grid-cols-1 gap-4">
          {Object.entries(buckets).map(([label, count]) => {
            const percentage = total > 0 ? (count / total) * 100 : 0;
            return (
              <div key={label} className="space-y-2">
                <div className="flex justify-between text-xs font-bold uppercase tracking-tight">
                  <span className="text-slate-500">{label}</span>
                  <span className="text-slate-900">{count} ({percentage.toFixed(0)}%)</span>
                </div>
                <Progress value={percentage} className={cn("h-2 bg-slate-100", `[&>*]:${getBucketColor(label)}`)} />
              </div>
            );
          })}
        </div>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center pt-2 border-t border-slate-50">
          Time from submission to approval
        </p>
      </CardContent>
    </Card>
  );
};

export default TATStatsCard;