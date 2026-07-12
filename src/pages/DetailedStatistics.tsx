"use client";

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Seo from '@/components/Seo';
import AdminAuthGuard from '@/components/AdminAuthGuard';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { ArrowLeft, RefreshCw, LayoutDashboard, Filter, Download, AlertCircle, TrendingUp, Target, ShieldCheck, Calendar, ChevronDown, Clock, Activity } from 'lucide-react';
import { useDetailedStats, ChartPeriod } from '@/hooks/useDetailedStats';
import MonthlyPerformanceCard from '@/components/dashboard/stats/MonthlyPerformanceCard';
import OverallPerformanceCard from '@/components/dashboard/stats/OverallPerformanceCard';
import CategoryBreakdownCard from '@/components/dashboard/stats/CategoryBreakdownCard';
import AlertFeedCard from '@/components/dashboard/stats/AlertFeedCard';
import CustomerLeaderboardCard from '@/components/dashboard/stats/CustomerLeaderboardCard';
import SubmissionChartsCard from '@/components/dashboard/stats/SubmissionChartsCard';
import TATStatsCard from '@/components/dashboard/stats/TATStatsCard';
import RepeatCustomerStatsCard from '@/components/dashboard/stats/RepeatCustomerStatsCard';
import CohortAnalysisCard from '@/components/dashboard/stats/CohortAnalysisCard';
import ExportDialog from '@/components/dashboard/ExportDialog';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { allBrands } from '@/data/brandData';

const DetailedStatistics: React.FC = () => {
  const {
    loading, error, monthlyStats, categoryBreakdown, alertFeed, customerLeaderboard,
    dailySubmissionData, dailyApprovedValueData, brandSubmissionCountData, tatStats,
    rejectionReasonBreakdown, repeatCustomerStats, cohortData, live24HourValue, conversionRatio,
    rejectionLossValue, overallSummary, absoluteOverallSummary, chartPeriod, setChartPeriod, brandFilter, setBrandFilter, 
    selectedMonth, setSelectedMonth, // New exports
    lastUpdated, refreshStats,
  } = useDetailedStats();

  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);

  if (loading) return <LoadingSpinner />;

  return (
    <AdminAuthGuard>
      <Seo 
        title="Detailed Statistics | GC BAZAR Admin" 
        description="Comprehensive analytics and operational metrics for GC BAZAR administration."
        noindex={true} 
      />
      
      <div className="min-h-screen bg-slate-50/50 flex flex-col">
        {/* 1️⃣ Modern Sticky Header */}
        <header className="sticky top-0 z-50 w-full bg-white border-b border-slate-200 shadow-sm">
          <div className="w-full max-w-[1800px] mx-auto px-4 md:px-8 h-16 md:h-20 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/admin/dashboard" className="p-2.5 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors">
                <ArrowLeft className="h-5 w-5 text-slate-600" />
              </Link>
              <div>
                <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <Activity className="h-6 w-6 text-primary" /> Operations Analytics
                </h1>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest hidden sm:block">
                  Last Sync: {lastUpdated}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Global Filters */}
              <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-xl border border-slate-200">
                <Filter className="h-3.5 w-3.5 text-slate-400" />
                <div className="flex gap-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 text-xs font-bold text-slate-600 hover:bg-white hover:shadow-sm border-transparent hover:border-slate-200 border transition-all gap-1">
                        {brandFilter} <ChevronDown className="h-3 w-3 opacity-50" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-xl">
                      <DropdownMenuItem onClick={() => setBrandFilter('All')} className="font-bold">All Brands</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      {allBrands.map(b => (
                        <DropdownMenuItem key={b.name} onClick={() => setBrandFilter(b.name)} className="font-bold">{b.name}</DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 text-xs font-bold text-slate-600 hover:bg-white hover:shadow-sm border-transparent hover:border-slate-200 border transition-all gap-1">
                        {chartPeriod === 'thisWeek' ? 'Last 7 Days' : chartPeriod === 'last30Days' ? 'Last 30 Days' : 'All Time'} 
                        <ChevronDown className="h-3 w-3 opacity-50" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-xl">
                      <DropdownMenuItem onClick={() => setChartPeriod('thisWeek')} className="font-bold">Last 7 Days</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setChartPeriod('last30Days')} className="font-bold">Last 30 Days</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setChartPeriod('allTime')} className="font-bold">All Time</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              <Button onClick={refreshStats} variant="outline" className="font-bold text-xs rounded-xl gap-2 h-10 px-4 border-slate-200 hover:bg-slate-50">
                <RefreshCw className="h-3.5 w-3.5" /> Sync
              </Button>
              <Button onClick={() => setIsExportDialogOpen(true)} className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl gap-2 h-10 px-4 shadow-lg shadow-slate-200">
                <Download className="h-3.5 w-3.5" /> Export
              </Button>
            </div>
          </div>
          
          {/* 2️⃣ Refined Summary Bar */}
          <div className="bg-slate-950 text-white py-3.5 px-4 md:px-8 overflow-x-auto border-t border-white/5">
            <div className="w-full max-w-[1800px] mx-auto flex items-center justify-between gap-12 whitespace-nowrap">
              <div className="flex items-center gap-10">
                <div className="flex flex-col">
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.15em] mb-0.5">Total Volume</span>
                  <span className="text-base font-black tracking-tight">₹{overallSummary.totalValue.toLocaleString()}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-black text-primary uppercase tracking-[0.15em] mb-0.5">Net Profit</span>
                  <span className="text-base font-black tracking-tight text-primary">₹{overallSummary.overallProfit.toLocaleString()}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-black text-blue-400 uppercase tracking-[0.15em] mb-0.5">Net Margin</span>
                  <span className="text-base font-black tracking-tight text-blue-300">{(overallSummary.overallProfit / overallSummary.totalValue * 100 || 0).toFixed(1)}%</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-black text-orange-400 uppercase tracking-[0.15em] mb-0.5">Bought (24h)</span>
                  <span className="text-base font-black tracking-tight text-orange-300">₹{live24HourValue.toLocaleString()}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2.5 px-4 py-1.5 rounded-xl bg-red-500/10 border border-red-500/20">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-red-400">Leakage: ₹{rejectionLossValue.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2.5 px-4 py-1.5 rounded-xl bg-green-500/10 border border-green-500/20">
                  <ShieldCheck className="h-3.5 w-3.5 text-green-500" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-green-400">Health: {conversionRatio.toFixed(0)}%</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-grow w-full max-w-[1800px] mx-auto px-4 md:px-8 py-8">
          <div className="space-y-8">
            {/* 3️⃣ First Row: Operational Efficiency */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <SubmissionChartsCard
                  dailySubmissionData={dailySubmissionData}
                  dailyApprovedValueData={dailyApprovedValueData}
                  brandSubmissionCountData={brandSubmissionCountData}
                  chartPeriod={chartPeriod}
                  setChartPeriod={setChartPeriod}
                />
              </div>
              <div className="space-y-8">
                <TATStatsCard averageApprovalTime={tatStats.averageApprovalTime} buckets={tatStats.buckets} />
                <MonthlyPerformanceCard 
                  {...monthlyStats} 
                  selectedMonth={selectedMonth} 
                  onMonthChange={setSelectedMonth} 
                />
                <OverallPerformanceCard summary={absoluteOverallSummary} />
              </div>
            </div>

            {/* 4️⃣ Second Row: Risk & Retention */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <CategoryBreakdownCard categoryBreakdown={categoryBreakdown} />
              <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8">
                <AlertFeedCard alerts={alertFeed} />
                <div className="space-y-8">
                  <RepeatCustomerStatsCard {...repeatCustomerStats} />
                  <CohortAnalysisCard data={cohortData} />
                </div>
              </div>
            </div>

            {/* 5️⃣ Bottom Row: Leaderboard */}
            <div className="pt-4">
              <CustomerLeaderboardCard leaderboard={customerLeaderboard} />
            </div>
          </div>
        </main>

        {/* Export Dialog */}
        <ExportDialog 
          isOpen={isExportDialogOpen} 
          onOpenChange={setIsExportDialogOpen} 
        />
      </div>
    </AdminAuthGuard>
  );
};

export default DetailedStatistics;