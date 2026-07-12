import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { BarChart as BarChartIcon, Clock, Tag, TrendingUp } from 'lucide-react';
import { ChartDataPoint, BrandSubmissionCount, ChartPeriod } from '@/hooks/useDetailedStats';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SubmissionChartsCardProps {
  dailySubmissionData: ChartDataPoint[];
  dailyApprovedValueData: ChartDataPoint[];
  brandSubmissionCountData: BrandSubmissionCount[];
  chartPeriod: ChartPeriod;
  setChartPeriod: (period: ChartPeriod) => void;
}

const SubmissionChartsCard: React.FC<SubmissionChartsCardProps> = ({
  dailySubmissionData,
  dailyApprovedValueData,
  brandSubmissionCountData,
  chartPeriod,
  setChartPeriod,
}) => {
  return (
    <Card className="shadow-sm border-slate-200 hover:shadow-md transition-all duration-300 rounded-3xl overflow-hidden bg-white">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-6 pb-2">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-primary/10 rounded-xl">
            <TrendingUp className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-lg font-black text-slate-900 tracking-tight">Submission Trends</CardTitle>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Volume & Value Analysis</p>
          </div>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
          {(['thisWeek', 'last30Days', 'allTime'] as ChartPeriod[]).map((p) => (
            <Button
              key={p}
              variant="ghost"
              size="sm"
              onClick={() => setChartPeriod(p)}
              className={cn(
                "h-8 px-3 text-[10px] font-black uppercase tracking-tighter rounded-lg transition-all",
                chartPeriod === p ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-700"
              )}
            >
              {p === 'thisWeek' ? 'Week' : p === 'last30Days' ? '30 Days' : 'All'}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="p-6 pt-4 space-y-10">
        
        {/* Daily Submissions Chart */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
              <Clock className="h-3.5 w-3.5" /> Daily Volume
            </h3>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailySubmissionData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                  itemStyle={{ fontWeight: 800, fontSize: '12px' }}
                  cursor={{ stroke: '#10b981', strokeWidth: 1, strokeDasharray: '4 4' }}
                />
                <Line type="monotone" dataKey="count" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6, strokeWidth: 0 }} name="Submissions" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Brand Distribution Chart */}
        <div className="space-y-4">
          <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <Tag className="h-3.5 w-3.5" /> Brand Distribution
          </h3>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={brandSubmissionCountData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="brand" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} name="Total Vouchers" barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SubmissionChartsCard;