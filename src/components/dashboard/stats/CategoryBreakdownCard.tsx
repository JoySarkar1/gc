import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tag, ChevronDown, ChevronUp, AlertCircle, TrendingUp, PieChart } from 'lucide-react';
import { CategoryStats } from '@/hooks/useDetailedStats';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface CategoryBreakdownCardProps {
  categoryBreakdown: CategoryStats[];
}

const CategoryBreakdownCard: React.FC<CategoryBreakdownCardProps> = ({ categoryBreakdown }) => {
  const [expandedBrand, setExpandedBrand] = useState<string | null>(null);

  return (
    <Card className="shadow-lg border-2 border-blue-100 hover:shadow-xl transition-all duration-300 bg-white lg:col-span-1">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-6 pb-2">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-xl">
            <PieChart className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <CardTitle className="text-xl font-black text-slate-800 tracking-tight">Brand Efficiency</CardTitle>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Performance by Category</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-6 pt-4 space-y-4 max-h-[600px] overflow-y-auto">
        {categoryBreakdown.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No category data available.</p>
        ) : (
          categoryBreakdown.map((category) => (
            <div key={category.brand} className="group rounded-2xl border border-slate-50 hover:border-blue-100 transition-all overflow-hidden">
              <div 
                className="p-4 cursor-pointer hover:bg-blue-50/30 transition-colors"
                onClick={() => setExpandedBrand(expandedBrand === category.brand ? null : category.brand)}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-black text-slate-900 uppercase tracking-tight">{category.brand}</span>
                    <Badge variant="secondary" className="bg-slate-100 text-slate-500 text-[9px] font-bold h-4 px-1.5">
                      {category.totalSubmissions} Subs
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black text-green-600">{category.netMargin.toFixed(1)}% Margin</span>
                    {expandedBrand === category.brand ? <ChevronUp className="h-4 w-4 text-slate-300" /> : <ChevronDown className="h-4 w-4 text-slate-300" />}
                  </div>
                </div>
                
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    <span>Approval Rate</span>
                    <span>{category.approvedRate.toFixed(0)}%</span>
                  </div>
                  <Progress value={category.approvedRate} className="h-1.5 bg-slate-100 [&>*]:bg-green-500" />
                </div>

                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="space-y-0.5">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Total Value</p>
                    <p className="text-sm font-black text-slate-900">₹{category.totalValue.toLocaleString()}</p>
                  </div>
                  <div className="space-y-0.5 text-right">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Net Profit</p>
                    <p className="text-sm font-black text-primary">₹{category.totalProfit.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {expandedBrand === category.brand && category.rejectionReasons && Object.keys(category.rejectionReasons).length > 0 && (
                <div className="px-4 pb-4 pt-2 bg-slate-50/50 border-t border-slate-100">
                  <p className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-2 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" /> Rejection Breakdown
                  </p>
                  <div className="space-y-2">
                    {Object.entries(category.rejectionReasons).map(([reason, count]) => {
                      const percentage = (count / (category.totalSubmissions - (category.totalSubmissions * category.approvedRate / 100))) * 100;
                      return (
                        <div key={reason} className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-600">{reason}</span>
                          <div className="flex items-center gap-2">
                            <div className="w-24 h-1 bg-slate-200 rounded-full overflow-hidden">
                              <div className="h-full bg-red-400" style={{ width: `${percentage}%` }} />
                            </div>
                            <span className="text-[10px] font-black text-slate-400 w-8 text-right">{count}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};

export default CategoryBreakdownCard;