import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CalendarDays, CheckCircle, XCircle, Clock, Wallet, Banknote, IndianRupee, DollarSign, ChevronRight } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { DailySummary } from '@/hooks/useVoucherSubmissions';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
  DrawerTrigger,
} from "@/components/ui/drawer";

interface DashboardDailyStatsProps {
  dailySummary: DailySummary;
  selectedPeriod: Date | 'thisWeek' | 'thisMonth' | 'today' | undefined;
  setSelectedPeriod: (period: Date | 'thisWeek' | 'thisMonth' | 'today' | undefined) => void;
  isMobile: boolean;
}

const DashboardDailyStats: React.FC<DashboardDailyStatsProps> = React.memo(({
  dailySummary,
  selectedPeriod,
  setSelectedPeriod,
  isMobile,
}) => {
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  const getTitleText = (period: Date | 'thisWeek' | 'thisMonth' | 'today' | undefined) => {
    if (!period) return "Select Period";
    if (period === 'today') return "Today's Activity";
    if (period === 'thisWeek') return "Weekly Activity";
    if (period === 'thisMonth') return "Monthly Activity";
    return format(period, 'dd MMM yyyy');
  };

  const handlePeriodChange = (period: Date | 'thisWeek' | 'thisMonth' | 'today') => {
    setSelectedPeriod(period);
    setIsPickerOpen(false);
  };

  const dailyProfit = dailySummary.totalValue - dailySummary.dailyPaidOutAmount;

  const PickerTriggerContent = (
    <div className="group cursor-pointer w-full h-full">
      <Card className="h-full shadow-sm border-slate-200 hover:border-primary/30 hover:shadow-md transition-all duration-300 rounded-3xl overflow-hidden bg-white">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 p-6 pb-2">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-secondary/10 rounded-xl">
              <CalendarDays className="h-6 w-6 text-secondary" />
            </div>
            <CardTitle className="text-xl font-black text-slate-800 tracking-tight">
              {getTitleText(selectedPeriod)}
            </CardTitle>
          </div>
          <Button variant="ghost" size="sm" className="text-xs font-black uppercase tracking-widest text-slate-400 group-hover:text-primary">
            Change <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent className="p-6 pt-4 space-y-6">
          {/* Pending Highlight */}
          <div className="bg-orange-50 rounded-2xl p-5 flex items-center justify-between border border-orange-100">
            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-white rounded-lg shadow-sm">
                <Clock className="h-6 w-6 text-orange-500" />
              </div>
              <span className="text-base font-bold text-orange-700 uppercase tracking-wider">Pending</span>
            </div>
            <span className="text-4xl font-black text-orange-600">{dailySummary.dailyPendingCount}</span>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-1">
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Total Submissions</p>
              <p className="text-3xl font-black text-slate-900">{dailySummary.totalCount}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Approved Value</p>
              <p className="text-3xl font-black text-slate-900">₹{dailySummary.totalValue.toLocaleString()}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 pt-4 border-t border-slate-100">
            <div className="space-y-1">
              <p className="text-xs font-black text-primary uppercase tracking-widest flex items-center gap-1">
                <DollarSign className="h-4 w-4" /> Profit
              </p>
              <p className="text-2xl font-black text-primary">₹{dailyProfit.toLocaleString()}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-black text-blue-600 uppercase tracking-widest flex items-center gap-1">
                <IndianRupee className="h-4 w-4" /> Paid Out
              </p>
              <p className="text-2xl font-black text-blue-600">₹{dailySummary.dailyPaidOutAmount.toLocaleString()}</p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <div className="flex flex-wrap gap-3">
              <Badge variant="secondary" className="bg-green-50 text-green-700 border-green-100 text-xs font-bold px-3 py-1.5">
                <CheckCircle className="h-4 w-4 mr-1.5" /> {dailySummary.dailyApprovedCount} Approved
              </Badge>
              <Badge variant="secondary" className="bg-red-50 text-red-700 border-red-100 text-xs font-bold px-3 py-1.5">
                <XCircle className="h-4 w-4 mr-1.5" /> {dailySummary.dailyRejectedCount} Rejected
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const PickerContent = (
    <div className="p-2 space-y-1">
      <Button
        variant="ghost"
        className={cn("w-full justify-start font-bold text-sm rounded-xl", selectedPeriod === 'today' && "bg-slate-100 text-primary")}
        onClick={() => handlePeriodChange('today')}
      >
        Today
      </Button>
      <Button
        variant="ghost"
        className={cn("w-full justify-start font-bold text-sm rounded-xl", selectedPeriod === 'thisWeek' && "bg-slate-100 text-primary")}
        onClick={() => handlePeriodChange('thisWeek')}
      >
        This Week
      </Button>
      <Button
        variant="ghost"
        className={cn("w-full justify-start font-bold text-sm rounded-xl", selectedPeriod === 'thisMonth' && "bg-slate-100 text-primary")}
        onClick={() => handlePeriodChange('thisMonth')}
      >
        This Month
      </Button>
      <div className="h-px bg-slate-100 my-2" />
      <Calendar
        mode="single"
        selected={selectedPeriod instanceof Date ? selectedPeriod : undefined}
        onSelect={(date) => date && handlePeriodChange(date)}
        initialFocus
        className="rounded-xl border-none"
      />
    </div>
  );

  if (isMobile) {
    return (
      <Drawer open={isPickerOpen} onOpenChange={setIsPickerOpen}>
        <DrawerTrigger asChild>
          {PickerTriggerContent}
        </DrawerTrigger>
        <DrawerContent className="rounded-t-[32px]">
          <DrawerHeader>
            <DrawerTitle className="text-2xl font-black tracking-tight">Select Timeframe</DrawerTitle>
            <DrawerDescription className="text-sm font-bold text-slate-400 uppercase tracking-widest">Choose a period to view statistics</DrawerDescription>
          </DrawerHeader>
          <div className="p-4">
            {PickerContent}
          </div>
          <DrawerFooter className="pt-0">
            <Button variant="outline" onClick={() => setIsPickerOpen(false)} className="rounded-2xl font-bold h-12">Close</Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Popover open={isPickerOpen} onOpenChange={setIsPickerOpen}>
      <PopoverTrigger asChild>
        {PickerTriggerContent}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0 rounded-2xl shadow-2xl border-slate-100" align="start">
        {PickerContent}
      </PopoverContent>
    </Popover>
  );
});

export default DashboardDailyStats;