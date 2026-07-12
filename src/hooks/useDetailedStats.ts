import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import {
  startOfMonth, endOfMonth, subMonths, format,
  startOfWeek, endOfWeek, subWeeks,
  startOfDay, endOfDay, subDays,
  differenceInMinutes, parseISO, isAfter, isSameMonth,
  eachMonthOfInterval, isSameYear,
} from 'date-fns';
import { calculatePayoutAmount } from '@/utils/submissionUtils';
import { generateStableUserId } from '@/utils/idGenerator';
import { VoucherSubmission, OverallSummary } from './useVoucherSubmissions';
import { allBrands } from '@/data/brandData';

// --- Interfaces for Detailed Stats ---

export interface MonthlyStats {
  currentMonth: string;
  totalSubmissions: number;
  approvedValue: number;
  totalProfit: number;
  rejectedCount: number;
  growthVsLastMonth: number;
}

export interface CategoryStats {
  brand: string;
  totalSubmissions: number;
  approvedRate: number;
  totalValue: number;
  totalProfit: number;
  netMargin: number;
  rejectionReasons: { [reason: string]: number };
}

export interface FraudAlert {
  type: 'multiple_wrong_code' | 'duplicate_voucher' | 'suspicious_high_value' | 'low_approval_rate' | 'payout_delay';
  submissionId?: string;
  phoneNumber?: string;
  details: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  timestamp: Date;
}

export interface LeaderboardCustomer {
  userId: string;
  full_name: string;
  phone_number: string;
  totalPaidOut: number;
  submissionCount: number;
  rejectionCount: number;
  isZeroRejection: boolean;
  riskScore: 'Low' | 'Medium' | 'High';
}

export interface ChartDataPoint {
  date: string;
  count?: number;
  value?: number;
}

export interface BrandSubmissionCount {
  brand: string;
  count: number;
}

export interface PayoutSpeedAnalysis {
  averagePayoutTime: string;
  percentUnder2Minutes: number;
  percentOver5Minutes: number;
}

export interface TATStats {
  averageApprovalTime: string;
  buckets: { [key: string]: number };
}

export interface RejectionReasonBreakdown {
  reason: string;
  count: number;
  percentage: number;
  lossValue: number;
}

export interface RepeatCustomerStats {
  totalCustomers: number;
  repeatCustomers: number;
  repeatCustomerPercentage: number;
  repeatSellerRate30Days: number;
  lifetimeValue: number;
}

export interface CohortData {
  month: string;
  totalUniqueUsers: number;
  newUsers: number;
  repeatedUsers: number;
  approvedVolume: number;
  payoutAmount: number;
  approvalRate: number;
}

export type ChartPeriod = 'last30Days' | 'thisWeek' | 'allTime';

export const useDetailedStats = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [allSubmissions, setAllSubmissions] = useState<VoucherSubmission[]>([]);
  const [chartPeriod, setChartPeriod] = useState<ChartPeriod>('last30Days');
  const [brandFilter, setBrandFilter] = useState<string>('All');
  const [selectedMonth, setSelectedMonth] = useState<Date>(new Date()); // New state for month selection
  const [lastUpdated, setLastUpdated] = useState<string>('');

  const [monthlyStats, setMonthlyStats] = useState<MonthlyStats>({
    currentMonth: '', totalSubmissions: 0, approvedValue: 0, totalProfit: 0, rejectedCount: 0, growthVsLastMonth: 0,
  });
  const [categoryBreakdown, setCategoryBreakdown] = useState<CategoryStats[]>([]);
  const [alertFeed, setAlertFeed] = useState<FraudAlert[]>([]);
  const [customerLeaderboard, setCustomerLeaderboard] = useState<LeaderboardCustomer[]>([]);
  const [dailySubmissionData, setDailySubmissionData] = useState<ChartDataPoint[]>([]);
  const [dailyApprovedValueData, setDailyApprovedValueData] = useState<ChartDataPoint[]>([]);
  const [brandSubmissionCountData, setBrandSubmissionCountData] = useState<BrandSubmissionCount[]>([]);
  const [tatStats, setTatStats] = useState<TATStats>({ 
    averageApprovalTime: 'N/A', 
    buckets: { '< 2 min': 0, '2-10 min': 0, '10-60 min': 0, '> 1 hr': 0 }
  });
  const [rejectionReasonBreakdown, setRejectionReasonBreakdown] = useState<RejectionReasonBreakdown[]>([]);
  const [repeatCustomerStats, setRepeatCustomerStats] = useState<RepeatCustomerStats>({ 
    totalCustomers: 0, repeatCustomers: 0, repeatCustomerPercentage: 0, repeatSellerRate30Days: 0, lifetimeValue: 0 
  });
  const [cohortData, setCohortData] = useState<CohortData[]>([]);
  const [live24HourValue, setLive24HourValue] = useState(0);
  const [conversionRatio, setConversionRatio] = useState(0);
  const [rejectionLossValue, setRejectionLossValue] = useState(0);
  const [overallSummary, setOverallSummary] = useState<OverallSummary>({ 
    totalCount: 0, totalValue: 0, overallPendingCount: 0, overallApprovedCount: 0, overallRejectedCount: 0, 
    overallUpiCount: 0, overallBankTransferCount: 0, overallPaidOutAmount: 0, overallProfit: 0 
  });
  const [absoluteOverallSummary, setAbsoluteOverallSummary] = useState<OverallSummary>({ 
    totalCount: 0, totalValue: 0, overallPendingCount: 0, overallApprovedCount: 0, overallRejectedCount: 0, 
    overallUpiCount: 0, overallBankTransferCount: 0, overallPaidOutAmount: 0, overallProfit: 0 
  });

  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const fetchDataAndProcessStats = useCallback(async () => {
    if (!mounted.current) return;
    setLoading(true);
    setError(null);

    try {
      let allData: any[] = [];
      let page = 0;
      const pageSize = 1000;
      let hasMore = true;

      while (hasMore) {
        const { data, error: fetchError } = await supabase
          .from('voucher_submissions')
          .select('*')
          .order('created_at', { ascending: false })
          .range(page * pageSize, (page + 1) * pageSize - 1);

        if (fetchError) throw fetchError;

        if (data && data.length > 0) {
          allData = [...allData, ...data];
          if (data.length < pageSize) hasMore = false;
          else page++;
        } else {
          hasMore = false;
        }
      }

      const parsedSubmissions: VoucherSubmission[] = allData.map((sub: any) => ({
        ...sub,
        expiry_date: sub.expiry_date ? parseISO(sub.expiry_date) : new Date(0),
        created_at: sub.created_at ? parseISO(sub.created_at) : new Date(0),
        updated_at: sub.updated_at ? parseISO(sub.updated_at) : new Date(0),
        display_user_id: sub.phone_number ? generateStableUserId(sub.phone_number) : 'N/A',
      }));

      if (mounted.current) {
        setAllSubmissions(parsedSubmissions);
        processAllStats(parsedSubmissions, chartPeriod, brandFilter, selectedMonth);
        setLastUpdated(format(new Date(), 'dd MMM, HH:mm'));
      }

    } catch (err: any) {
      console.error("Error fetching stats:", err.message);
      if (mounted.current) setError("Failed to load statistics.");
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, [supabase, chartPeriod, brandFilter, selectedMonth]);

  const processAllStats = useCallback((submissions: VoucherSubmission[], period: ChartPeriod, brand: string, month: Date) => {
    if (!mounted.current) return;
    const now = new Date();

    // 1. Calculate Absolute Overall (Day 1 to Now)
    const absApproved = submissions.filter(s => s.status === 'approved');
    const absRejected = submissions.filter(s => s.status === 'rejected');
    const absTotalValue = absApproved.reduce((sum, s) => sum + s.gift_card_value, 0);
    let absPaidOut = 0;
    absApproved.forEach(s => { if (s.payment_status === 'payment_done') absPaidOut += calculatePayoutAmount(s); });

    setAbsoluteOverallSummary({
      totalCount: submissions.length,
      totalValue: absTotalValue,
      overallPendingCount: submissions.filter(s => s.status === 'pending').length,
      overallApprovedCount: absApproved.length,
      overallRejectedCount: absRejected.length,
      overallUpiCount: submissions.filter(s => s.payment_method === 'UPI').length,
      overallBankTransferCount: submissions.filter(s => s.payment_method === 'Bank Transfer').length,
      overallPaidOutAmount: absPaidOut,
      overallProfit: absTotalValue - absPaidOut,
    });

    // 2. Apply Global Filters
    let filtered = submissions;
    if (period === 'thisWeek') filtered = filtered.filter(s => s.created_at >= subWeeks(now, 1));
    else if (period === 'last30Days') filtered = filtered.filter(s => s.created_at >= subDays(now, 30));
    if (brand !== 'All') filtered = filtered.filter(s => s.brand === brand);

    // 3. Basic Metrics (Filtered)
    const approved = filtered.filter(s => s.status === 'approved');
    const rejected = filtered.filter(s => s.status === 'rejected');
    const totalValue = approved.reduce((sum, s) => sum + s.gift_card_value, 0);
    const lossValue = rejected.reduce((sum, s) => sum + s.gift_card_value, 0);
    setRejectionLossValue(lossValue);

    let paidOut = 0;
    approved.forEach(s => { if (s.payment_status === 'payment_done') paidOut += calculatePayoutAmount(s); });
    
    setOverallSummary({
      totalCount: filtered.length,
      totalValue,
      overallPendingCount: filtered.filter(s => s.status === 'pending').length,
      overallApprovedCount: approved.length,
      overallRejectedCount: rejected.length,
      overallUpiCount: filtered.filter(s => s.payment_method === 'UPI').length,
      overallBankTransferCount: filtered.filter(s => s.payment_method === 'Bank Transfer').length,
      overallPaidOutAmount: paidOut,
      overallProfit: totalValue - paidOut,
    });

    // 4. Monthly Performance Calculation (Based on selectedMonth)
    const targetMonthStart = startOfMonth(month);
    const targetMonthEnd = endOfMonth(month);
    const prevMonthStart = startOfMonth(subMonths(month, 1));
    const prevMonthEnd = endOfMonth(subMonths(month, 1));
    
    const targetMonthSubs = submissions.filter(s => s.created_at >= targetMonthStart && s.created_at <= targetMonthEnd);
    const prevMonthSubs = submissions.filter(s => s.created_at >= prevMonthStart && s.created_at <= prevMonthEnd);

    const targetMonthApproved = targetMonthSubs.filter(s => s.status === 'approved');
    const prevMonthApproved = prevMonthSubs.filter(s => s.status === 'approved');

    const targetMonthValue = targetMonthApproved.reduce((sum, s) => sum + s.gift_card_value, 0);
    const prevMonthValue = prevMonthApproved.reduce((sum, s) => sum + s.gift_card_value, 0);

    const targetMonthProfit = targetMonthApproved.reduce((sum, s) => sum + (s.gift_card_value - calculatePayoutAmount(s)), 0);

    setMonthlyStats({
      currentMonth: format(month, 'MMMM yyyy'),
      totalSubmissions: targetMonthSubs.length,
      approvedValue: targetMonthValue,
      totalProfit: targetMonthProfit,
      rejectedCount: targetMonthSubs.filter(s => s.status === 'rejected').length,
      growthVsLastMonth: prevMonthValue > 0 ? ((targetMonthValue - prevMonthValue) / prevMonthValue) * 100 : (targetMonthValue > 0 ? 100 : 0),
    });

    // 5. Repeat Customer Stats
    const userMap = new Map<string, VoucherSubmission[]>();
    submissions.forEach(s => {
      if (!userMap.has(s.phone_number)) userMap.set(s.phone_number, []);
      userMap.get(s.phone_number)!.push(s);
    });

    const totalCustomers = userMap.size;
    const repeatCustomers = Array.from(userMap.values()).filter(subs => subs.length > 1).length;
    const totalLifetimeValue = submissions
      .filter(s => s.status === 'approved' && s.payment_status === 'payment_done')
      .reduce((sum, s) => sum + calculatePayoutAmount(s), 0);

    setRepeatCustomerStats({
      totalCustomers,
      repeatCustomers,
      repeatCustomerPercentage: totalCustomers > 0 ? (repeatCustomers / totalCustomers) * 100 : 0,
      repeatSellerRate30Days: 0,
      lifetimeValue: totalLifetimeValue,
    });

    // 6. Cohort Analysis
    const userFirstSub = new Map<string, Date>();
    submissions.forEach(s => {
      if (!userFirstSub.has(s.phone_number) || s.created_at < userFirstSub.get(s.phone_number)!) {
        userFirstSub.set(s.phone_number, s.created_at);
      }
    });

    const last6Months = eachMonthOfInterval({
      start: subMonths(startOfMonth(now), 5),
      end: startOfMonth(now)
    });

    const cohortResults: CohortData[] = last6Months.map(monthDate => {
      const mStart = startOfMonth(monthDate);
      const mEnd = endOfMonth(monthDate);
      const mKey = format(monthDate, 'MMM yyyy');

      const mSubs = submissions.filter(s => s.created_at >= mStart && s.created_at <= mEnd);
      const uniqueUsersInMonth = new Set(mSubs.map(s => s.phone_number));
      
      let newUsersCount = 0;
      uniqueUsersInMonth.forEach(phone => {
        const firstSub = userFirstSub.get(phone);
        if (firstSub && firstSub >= mStart && firstSub <= mEnd) {
          newUsersCount++;
        }
      });

      const approvedInMonth = mSubs.filter(s => s.status === 'approved');
      const approvedVolume = approvedInMonth.reduce((sum, s) => sum + s.gift_card_value, 0);
      const payoutAmount = approvedInMonth.reduce((sum, s) => sum + calculatePayoutAmount(s), 0);

      return {
        month: mKey,
        totalUniqueUsers: uniqueUsersInMonth.size,
        newUsers: newUsersCount,
        repeatedUsers: uniqueUsersInMonth.size - newUsersCount,
        approvedVolume,
        payoutAmount,
        approvalRate: mSubs.length > 0 ? (approvedInMonth.length / mSubs.length) * 100 : 0,
      };
    }).reverse();

    setCohortData(cohortResults);

    // 7. Other Stats
    const alerts: FraudAlert[] = [];
    const last24h = submissions.filter(s => s.created_at >= subDays(now, 1));
    allBrands.forEach(b => {
      const brandSubs = last24h.filter(s => s.brand === b.name);
      if (brandSubs.length >= 5) {
        const rate = (brandSubs.filter(s => s.status === 'approved').length / brandSubs.length) * 100;
        if (rate < 70) {
          alerts.push({
            type: 'low_approval_rate',
            details: `${b.name} approval rate dropped to ${rate.toFixed(0)}% in last 24h`,
            riskLevel: 'High',
            timestamp: new Date(),
          });
        }
      }
    });
    setAlertFeed(alerts.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()));

    const dailyData: { [key: string]: ChartDataPoint } = {};
    filtered.forEach(s => {
      const dateKey = format(s.created_at, 'dd MMM');
      if (!dailyData[dateKey]) dailyData[dateKey] = { date: dateKey, count: 0, value: 0 };
      dailyData[dateKey].count!++;
      if (s.status === 'approved') dailyData[dateKey].value! += s.gift_card_value;
    });
    setDailySubmissionData(Object.values(dailyData).reverse());

    const brandCounts: { [key: string]: number } = {};
    filtered.forEach(s => {
      brandCounts[s.brand] = (brandCounts[s.brand] || 0) + 1;
    });
    setBrandSubmissionCountData(Object.entries(brandCounts).map(([brand, count]) => ({ brand, count })));

    const approvedWithTime = approved.filter(s => s.updated_at);
    const buckets = { '< 2 min': 0, '2-10 min': 0, '10-60 min': 0, '> 1 hr': 0 };
    let totalMin = 0;
    approvedWithTime.forEach(s => {
      const diff = differenceInMinutes(s.updated_at!, s.created_at);
      totalMin += diff;
      if (diff <= 2) buckets['< 2 min']++;
      else if (diff <= 10) buckets['2-10 min']++;
      else if (diff <= 60) buckets['10-60 min']++;
      else buckets['> 1 hr']++;
    });
    setTatStats({
      averageApprovalTime: approvedWithTime.length > 0 ? `${Math.round(totalMin / approvedWithTime.length)} min` : 'N/A',
      buckets
    });

    setConversionRatio(filtered.length > 0 ? (approved.length / filtered.length) * 100 : 0);
    setLive24HourValue(submissions.filter(s => s.status === 'approved' && s.created_at >= subDays(now, 1)).reduce((sum, s) => sum + s.gift_card_value, 0));

    const categoryMap = new Map<string, any>();
    filtered.forEach(s => {
      if (!categoryMap.has(s.brand)) {
        categoryMap.set(s.brand, { total: 0, approved: 0, value: 0, profit: 0, reasons: {} });
      }
      const cat = categoryMap.get(s.brand);
      cat.total++;
      if (s.status === 'approved') {
        cat.approved++;
        cat.value += s.gift_card_value;
        cat.profit += (s.gift_card_value - calculatePayoutAmount(s));
      } else if (s.status === 'rejected' && s.reject_reason) {
        cat.reasons[s.reject_reason] = (cat.reasons[s.reject_reason] || 0) + 1;
      }
    });

    setCategoryBreakdown(Array.from(categoryMap.entries()).map(([brandName, data]) => ({
      brand: brandName,
      totalSubmissions: data.total,
      approvedRate: (data.approved / data.total) * 100,
      totalValue: data.value,
      totalProfit: data.profit,
      netMargin: data.value > 0 ? (data.profit / data.value) * 100 : 0,
      rejectionReasons: data.reasons,
    })).sort((a, b) => b.totalValue - a.totalValue));

    setCustomerLeaderboard(Array.from(userMap.entries()).map(([phone, subs]) => {
      const rejCount = subs.filter(s => s.status === 'rejected').length;
      const rejRate = (rejCount / subs.length) * 100;
      const riskScore: 'Low' | 'Medium' | 'High' = rejRate > 50 ? 'High' : rejRate > 20 ? 'Medium' : 'Low';
      return {
        userId: generateStableUserId(phone),
        full_name: subs[0].full_name,
        phone_number: phone,
        totalPaidOut: subs.filter(s => s.status === 'approved' && s.payment_status === 'payment_done').reduce((sum, s) => sum + calculatePayoutAmount(s), 0),
        submissionCount: subs.length,
        rejectionCount: rejCount,
        isZeroRejection: rejCount === 0,
        riskScore
      };
    }).sort((a, b) => b.totalPaidOut - a.totalPaidOut).slice(0, 10));

  }, []);

  useEffect(() => {
    fetchDataAndProcessStats();
  }, [fetchDataAndProcessStats]);

  return {
    loading, error, monthlyStats, categoryBreakdown, alertFeed, customerLeaderboard,
    dailySubmissionData, dailyApprovedValueData, brandSubmissionCountData, tatStats,
    rejectionReasonBreakdown, repeatCustomerStats, cohortData, live24HourValue, conversionRatio,
    rejectionLossValue, overallSummary, absoluteOverallSummary, chartPeriod, setChartPeriod, brandFilter, setBrandFilter, 
    selectedMonth, setSelectedMonth, // Exporting month selection
    lastUpdated, refreshStats: fetchDataAndProcessStats,
  };
};