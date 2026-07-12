import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, TrendingUp, BarChart3, UserPlus, Repeat, IndianRupee, CheckCircle } from 'lucide-react';
import { CohortData } from '@/hooks/useDetailedStats';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface CohortAnalysisCardProps {
  data: CohortData[];
}

const CohortAnalysisCard: React.FC<CohortAnalysisCardProps> = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <Card className="shadow-lg border-2 border-indigo-100 bg-white">
        <CardHeader>
          <CardTitle className="text-xl font-black text-slate-800">Cohort Analysis</CardTitle>
        </CardHeader>
        <CardContent className="py-12 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">
          No cohort data available
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg border-2 border-indigo-100 hover:shadow-xl transition-all duration-300 bg-white">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-6 pb-2">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-100 rounded-xl">
            <BarChart3 className="h-6 w-6 text-indigo-600" />
          </div>
          <div>
            <CardTitle className="text-xl font-black text-slate-800 tracking-tight">Cohort Analysis</CardTitle>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">User Stickiness & Growth (Last 6 Months)</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-6 pt-4 space-y-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                <th className="pb-3">Month</th>
                <th className="pb-3 text-center">Users (New/Rep)</th>
                <th className="pb-3 text-right">Approved Vol.</th>
                <th className="pb-3 text-right">Payout</th>
                <th className="pb-3 text-right">Approval %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {data.map((cohort) => (
                <tr key={cohort.month} className="group hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 text-xs font-black text-slate-900">{cohort.month}</td>
                  <td className="py-4">
                    <div className="flex flex-col items-center">
                      <span className="text-xs font-black text-slate-800">{cohort.totalUniqueUsers || 0}</span>
                      <div className="flex items-center gap-2 mt-1">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="flex items-center gap-0.5 text-[9px] font-bold text-green-600 bg-green-50 px-1 rounded">
                              <UserPlus className="h-2 w-2" /> {cohort.newUsers || 0}
                            </span>
                          </TooltipTrigger>
                          <TooltipContent><p>New Users</p></TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="flex items-center gap-0.5 text-[9px] font-bold text-blue-600 bg-blue-50 px-1 rounded">
                              <Repeat className="h-2 w-2" /> {cohort.repeatedUsers || 0}
                            </span>
                          </TooltipTrigger>
                          <TooltipContent><p>Repeated Users</p></TooltipContent>
                        </Tooltip>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 text-xs font-black text-slate-900 text-right">₹{(cohort.approvedVolume || 0).toLocaleString()}</td>
                  <td className="py-4 text-xs font-black text-primary text-right">₹{(cohort.payoutAmount || 0).toLocaleString()}</td>
                  <td className="py-4">
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-xs font-black text-slate-900">{(cohort.approvalRate || 0).toFixed(0)}%</span>
                      <div className="w-16 h-1 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500" style={{ width: `${cohort.approvalRate || 0}%` }} />
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};

export default CohortAnalysisCard;