import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CalendarDays, TrendingUp, TrendingDown, DollarSign, XCircle, ArrowUpRight, ArrowDownRight, ChevronDown } from 'lucide-react';
import { MonthlyStats } from '@/hooks/useDetailedStats';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from '@/components/ui/button';
import { format, subMonths, startOfMonth, eachMonthOfInterval } from 'date-fns';

interface MonthlyPerformanceCardProps extends MonthlyStats {
  selectedMonth: Date;
  onMonthChange: (date: Date) => void;
}

const MonthlyPerformanceCard: React.FC<MonthlyPerformanceCardProps> = ({
  currentMonth,
  totalSubmissions,
  approvedValue,
  totalProfit,
  rejectedCount,
  growthVsLastMonth,
  selectedMonth,
  onMonthChange,
}) => {
  const isGrowthPositive = growthVsLastMonth >= 0;

  // Generate last 12 months for selection
  const months = eachMonthOfInterval({
    start: subMonths(startOfMonth(new Date()), 11),
    end: startOfMonth(new Date())
  }).reverse();

  return (
    <Card className="shadow-sm border-slate-200 hover:shadow-md transition-all duration-300 rounded-2xl overflow-hidden bg-white">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-5 pb-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-primary/10 rounded-lg">
            <CalendarDays className="h-4 w-4 text-primary" />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-auto p-0 text-sm font-black uppercase tracking-widest text-slate-800 hover:bg-transparent flex items-center gap-1">
                {currentMonth} <ChevronDown className="h-3 w-3 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48 rounded-xl shadow-xl">
              {months.map((m) => (
                <DropdownMenuItem 
                  key={m.toISOString()} 
                  onClick={() => onMonthChange(m)}
                  className={cn("font-bold", format(m, 'MMMM yyyy') === currentMonth && "text-primary bg-primary/5")}
                >
                  {format(m, 'MMMM yyyy')}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className={cn(
          "flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter",
          isGrowthPositive ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
        )}>
          {isGrowthPositive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
          {Math.abs(growthVsLastMonth).toFixed(1)}%
        </div>
      </CardHeader>
      <CardContent className="p-5 pt-4 space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Approved Value</p>
            <p className="text-xl font-black text-slate-900">₹{approvedValue.toLocaleString()}</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-primary uppercase tracking-widest">Net Profit</p>
            <p className="text-xl font-black text-primary">₹{totalProfit.toLocaleString()}</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-50">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
            <span className="text-xs font-bold text-slate-500">{totalSubmissions} Submissions</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
            <span className="text-xs font-bold text-slate-500">{rejectedCount} Rejections</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default MonthlyPerformanceCard;