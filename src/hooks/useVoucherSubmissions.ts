"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfDay, endOfDay, subDays, subMonths } from 'date-fns';
import { calculatePayoutAmount } from '@/utils/submissionUtils';
import { generateStableUserId } from '@/utils/idGenerator';

export interface VoucherSubmission {
  id: string;
  user_id?: string; 
  display_user_id?: string; 
  full_name: string;
  phone_number: string;
  email?: string;
  brand: string;
  gift_card_value: number;
  voucher_code: string;
  pin?: string;
  expiry_date: Date;
  additional_info?: string;
  payment_method: string;
  upi_id?: string;
  bank_account_number?: string;
  ifsc_code?: string;
  bank_name?: string;
  payment_details?: string;
  status: 'pending' | 'approved' | 'rejected'; 
  sub_status?: 'Amount Match' | 'Amount Mismatch' | null;
  reject_reason?: 'Invalid' | 'Already Claimed' | 'Expired' | 'Other' | null;
  payment_status?: 'pending_payment' | 'payment_done';
  created_at: Date;
  updated_at?: Date;
  admin_notes?: string;
  transaction_id?: string | null;
  recaptcha_token?: string | null;
  turnstile_token?: string | null;
  submission_batch_id?: string | null; 
  sell_batch_id?: string | null; 
  ip_address?: string; 
  sell_batches?: { buyer_name: string }; 
}

export interface VoucherSubmissionFilters {
  status?: VoucherSubmission['status'] | 'All';
  brand?: string | 'All';
  minAmount?: number;
  maxAmount?: number;
  startDate?: Date;
  endDate?: Date;
  idSearchQuery?: string;
  paymentStatus?: VoucherSubmission['payment_status'] | 'All';
  userId?: string; 
  sellBatchId?: string;
  batchId?: string;
}

export interface OverallSummary {
  totalCount: number;
  totalValue: number;
  overallPendingCount: number;
  overallApprovedCount: number;
  overallRejectedCount: number;
  overallUpiCount: number;
  overallBankTransferCount: number;
  overallPaidOutAmount: number;
  overallProfit: number;
}

export interface MonthlySummary {
  totalCount: number;
  totalValue: number;
  monthlyPendingCount: number;
  monthlyApprovedCount: number;
  monthlyRejectedCount: number;
  monthlyUpiCount: number;
  monthlyBankTransferCount: number;
  monthlyPaidOutAmount: number;
  monthlyProfit: number;
  monthlyGrowthVsLastMonth: number;
}

export interface DailySummary {
  totalCount: number;
  totalValue: number;
  dailyBrandCounts: { [brand: string]: number };
  dailyApprovedCount: number;
  dailyRejectedCount: number;
  dailyPendingCount: number;
  dailyUpiCount: number;
  dailyBankTransferCount: number;
  dailyPaidOutAmount: number;
}

export interface SellBatch {
  id: string;
  created_at: Date;
  total_value: number;
  user_id?: string;
  admin_notes?: string;
  submission_count: number; 
  buyer_name?: string;
  buyer_phone?: string;
  total_vouchers?: number;
  payment_method?: string;
  upi_id?: string;
  account_holder_name?: string;
  account_number?: string;
  ifsc_code?: string;
  status?: 'pending' | 'approved' | 'rejected' | 'paid';
  profiles?: { full_name: string; phone_number: string };
}

const safeParseDate = (dateInput: string | Date | null | undefined): Date => {
  if (dateInput instanceof Date) {
    return isNaN(dateInput.getTime()) ? new Date(0) : dateInput;
  }
  if (!dateInput) {
    return new Date(0); 
  }
  const parsed = new Date(dateInput);
  if (isNaN(parsed.getTime())) {
    return new Date(0);
  }
  return parsed;
};

const safeParseNumber = (value: any): number => {
  const num = Number(value);
  return isNaN(num) ? 0 : num;
};

const getISTPeriodBoundariesUTC = (periodType: 'day' | 'week' | 'month', date: Date) => {
  const IST_OFFSET_MS = 5.5 * 3600000;
  const currentISTDate = new Date(date.getTime() + IST_OFFSET_MS); 

  const istYear = currentISTDate.getUTCFullYear();
  const istMonth = currentISTDate.getUTCMonth();
  const istDayOfMonth = currentISTDate.getUTCDate();
  const istDayOfWeek = currentISTDate.getUTCDay(); 

  let startOfPeriodUTC: Date;
  let endOfPeriodUTC: Date;

  if (periodType === 'day') {
    const startOfDayIST = new Date(Date.UTC(istYear, istMonth, istDayOfMonth, 0, 0, 0, 0));
    startOfPeriodUTC = new Date(startOfDayIST.getTime() - IST_OFFSET_MS);
    const endOfDayIST = new Date(Date.UTC(istYear, istMonth, istDayOfMonth, 23, 59, 59, 999));
    endOfPeriodUTC = new Date(endOfDayIST.getTime() - IST_OFFSET_MS);
  } else if (periodType === 'week') {
    const diffToMonday = (istDayOfWeek === 0) ? -6 : (1 - istDayOfWeek); 
    const startOfWeekDayIST = new Date(Date.UTC(istYear, istMonth, istDayOfMonth + diffToMonday, 0, 0, 0, 0));
    startOfPeriodUTC = new Date(startOfWeekDayIST.getTime() - IST_OFFSET_MS);
    const endOfWeekDayIST = new Date(startOfWeekDayIST.getTime() + 6 * 24 * 3600000); 
    const endOfWeekIST = new Date(Date.UTC(endOfWeekDayIST.getUTCFullYear(), endOfWeekDayIST.getUTCMonth(), endOfWeekDayIST.getUTCDate(), 23, 59, 59, 999));
    endOfPeriodUTC = new Date(endOfWeekIST.getTime() - IST_OFFSET_MS);
  } else { 
    const startOfMonthIST = new Date(Date.UTC(istYear, istMonth, 1, 0, 0, 0, 0));
    startOfPeriodUTC = new Date(startOfMonthIST.getTime() - IST_OFFSET_MS);
    const endOfMonthIST = new Date(Date.UTC(istYear, istMonth + 1, 0, 23, 59, 59, 999)); 
    endOfPeriodUTC = new Date(endOfMonthIST.getTime() - IST_OFFSET_MS);
  }

  return { startDate: startOfPeriodUTC, endDate: endOfPeriodUTC };
};


export const useVoucherSubmissions = (
  currentSelectedPeriod: Date | 'thisWeek' | 'thisMonth' | 'today' = 'today',
  autoFetch = true 
) => {
  const [submissions, setSubmissions] = useState<VoucherSubmission[]>([]);
  const [loading, setLoading] = useState(autoFetch);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [allSubmissionsSummary, setAllSubmissionsSummary] = useState<OverallSummary>({ totalCount: 0, totalValue: 0, overallPendingCount: 0, overallApprovedCount: 0, overallRejectedCount: 0, overallUpiCount: 0, overallBankTransferCount: 0, overallPaidOutAmount: 0, overallProfit: 0 });
  const [monthlySubmissionsSummary, setMonthlySubmissionsSummary] = useState<MonthlySummary>({ totalCount: 0, totalValue: 0, monthlyPendingCount: 0, monthlyApprovedCount: 0, monthlyRejectedCount: 0, monthlyUpiCount: 0, monthlyBankTransferCount: 0, monthlyPaidOutAmount: 0, monthlyProfit: 0, monthlyGrowthVsLastMonth: 0 });
  const [dailySubmissionsSummary, setDailySubmissionsSummary] = useState<DailySummary>({ totalCount: 0, totalValue: 0, dailyBrandCounts: {}, dailyApprovedCount: 0, dailyRejectedCount: 0, dailyPendingCount: 0, dailyUpiCount: 0, dailyBankTransferCount: 0, dailyPaidOutAmount: 0 });
  const [pendingCountsByBrand, setPendingCountsByBrand] = useState<{ [brand: string]: number }>({});
  const [pendingValuesByBrand, setPendingValuesByBrand] = useState<{ [brand: string]: number }>({});
  const [brandSpecificSummary, setBrandSpecificSummary] = useState<OverallSummary>({ totalCount: 0, totalValue: 0, overallPendingCount: 0, overallApprovedCount: 0, overallRejectedCount: 0, overallUpiCount: 0, overallBankTransferCount: 0, overallPaidOutAmount: 0, overallProfit: 0 });
  const [pendingBatchesCount, setPendingBatchesCount] = useState(0);

  const filtersRef = useRef<VoucherSubmissionFilters>({});
  const currentPageRef = useRef(1);
  const itemsPerPageRef = useRef(10);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const applyFiltersToQuery = useCallback((query: any, currentFilters: VoucherSubmissionFilters) => {
    if (currentFilters.userId) query = query.eq('user_id', currentFilters.userId);
    if (currentFilters.status && currentFilters.status !== 'All') query = query.eq('status', currentFilters.status);
    if (currentFilters.brand && currentFilters.brand !== 'All') query = query.eq('brand', currentFilters.brand);
    if (currentFilters.minAmount) query = query.gte('gift_card_value', currentFilters.minAmount);
    if (currentFilters.maxAmount) query = query.lte('gift_card_value', currentFilters.maxAmount);
    if (currentFilters.startDate) query = query.gte('created_at', startOfDay(currentFilters.startDate).toISOString());
    if (currentFilters.endDate) query = query.lte('created_at', endOfDay(currentFilters.endDate).toISOString());
    if (currentFilters.idSearchQuery) query = query.ilike('id', `%${currentFilters.idSearchQuery}%`);
    if (currentFilters.paymentStatus && currentFilters.paymentStatus !== 'All') query = query.eq('payment_status', currentFilters.paymentStatus);
    if (currentFilters.sellBatchId) query = query.eq('sell_batch_id', currentFilters.sellBatchId);
    if (currentFilters.batchId) query = query.eq('submission_batch_id', currentFilters.batchId);
    return query;
  }, []);

  const fetchSubmissions = useCallback(async (
    currentFilters: VoucherSubmissionFilters = {},
    page: number = currentPageRef.current,
    pageSize: number = itemsPerPageRef.current
  ): Promise<VoucherSubmission[]> => { 
    if (mounted.current) setLoading(true);
    if (mounted.current) setError(null);
    filtersRef.current = currentFilters;
    currentPageRef.current = page;
    itemsPerPageRef.current = pageSize;

    try {
      let query = supabase
        .from('voucher_submissions')
        .select('*, sell_batches!sell_batch_id(buyer_name)', { count: 'exact' });

      query = applyFiltersToQuery(query, currentFilters);

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.order('created_at', { ascending: false }).range(from, to);

      const { data, error, count } = await query;
      if (error) throw error;

      const parsedData: VoucherSubmission[] = data.map((sub: any) => ({
        ...sub,
        expiry_date: safeParseDate(sub.expiry_date),
        created_at: safeParseDate(sub.created_at),
        updated_at: safeParseDate(sub.updated_at),
        display_user_id: sub.phone_number ? generateStableUserId(sub.phone_number) : 'N/A',
      }));
      if (mounted.current) {
        setSubmissions(parsedData);
        setTotalCount(count || 0);
        setCurrentPage(page);
        setItemsPerPage(pageSize);
      }
      return parsedData; 
    } catch (err: any) {
      if (mounted.current) setError("Failed to fetch submissions: " + err.message);
      return []; 
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, [supabase, applyFiltersToQuery]);

  const submitVoucher = async (payload: any) => {
    if (mounted.current) setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const response = await fetch("/api/submit", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": session ? `Bearer ${session.access_token}` : ""
        },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Submission failed");
      return result;
    } catch (err: any) {
      throw err;
    } finally {
      if (mounted.current) setLoading(false);
    }
  };

  const fetchAllFilteredSubmissions = useCallback(async (currentFilters: VoucherSubmissionFilters = {}): Promise<VoucherSubmission[]> => {
    try {
      let allData: any[] = [];
      let page = 0;
      const pageSize = 1000;
      let hasMore = true;

      while (hasMore) {
        let query = supabase
          .from('voucher_submissions')
          .select('*, sell_batches!sell_batch_id(buyer_name)');

        query = applyFiltersToQuery(query, currentFilters);
        query = query.order('created_at', { ascending: false }).range(page * pageSize, (page + 1) * pageSize - 1);

        const { data, error } = await query;
        if (error) throw error;
        
        if (data && data.length > 0) {
          allData = [...allData, ...data];
          if (data.length < pageSize) hasMore = false;
          else page++;
        } else {
          hasMore = false;
        }
      }

      return allData.map((sub: any) => ({
        ...sub,
        expiry_date: safeParseDate(sub.expiry_date),
        created_at: safeParseDate(sub.created_at),
        updated_at: safeParseDate(sub.updated_at),
        display_user_id: sub.phone_number ? generateStableUserId(sub.phone_number) : 'N/A',
      }));
    } catch (err: any) {
      return [];
    }
  }, [supabase, applyFiltersToQuery]);

  const fetchAllSubmissionsSummary = useCallback(async () => {
    try {
      let allData: any[] = [];
      let page = 0;
      const pageSize = 1000;
      let hasMore = true;

      while (hasMore) {
        const { data, error } = await supabase
          .from('voucher_submissions')
          .select('gift_card_value, status, payment_method, payment_status, updated_at, brand')
          .range(page * pageSize, (page + 1) * pageSize - 1);
        if (error) throw error;
        if (data && data.length > 0) {
          allData = [...allData, ...data];
          if (data.length < pageSize) hasMore = false;
          else page++;
        } else hasMore = false;
      }

      const approvedSubmissions = allData.filter(sub => sub.status === 'approved');
      const totalValue = approvedSubmissions.reduce((sum, sub) => sum + safeParseNumber(sub.gift_card_value), 0);
      const overallPaidOutAmount = allData.filter(sub => sub.status === 'approved' && sub.payment_status === 'payment_done')
                                       .reduce((sum, sub) => sum + calculatePayoutAmount(sub as VoucherSubmission), 0);

      if (mounted.current) {
        setAllSubmissionsSummary({
          totalCount: allData.length,
          totalValue: totalValue,
          overallPendingCount: allData.filter(sub => sub.status === 'pending').length,
          overallApprovedCount: approvedSubmissions.length,
          overallRejectedCount: allData.filter(sub => sub.status === 'rejected').length,
          overallUpiCount: allData.filter(sub => sub.payment_method === 'UPI').length,
          overallBankTransferCount: allData.filter(sub => sub.payment_method === 'Bank Transfer').length,
          overallPaidOutAmount: overallPaidOutAmount,
          overallProfit: totalValue - overallPaidOutAmount,
        });
      }
    } catch (err: any) {
      console.error("Error fetching all submissions summary:", err.message);
    }
  }, [supabase]);

  const fetchMonthlySummary = useCallback(async () => {
    try {
      const now = new Date();
      const { startDate: currentMonthStart, endDate: currentMonthEnd } = getISTPeriodBoundariesUTC('month', now);
      const { startDate: lastMonthStart, endDate: lastMonthEnd } = getISTPeriodBoundariesUTC('month', subMonths(now, 1));

      let allData: any[] = [];
      let page = 0;
      const pageSize = 1000;
      let hasMore = true;

      while (hasMore) {
        const { data, error } = await supabase
          .from('voucher_submissions')
          .select('gift_card_value, status, payment_method, payment_status, created_at, updated_at, brand, id')
          .range(page * pageSize, (page + 1) * pageSize - 1);
        if (error) throw error;
        if (data && data.length > 0) {
          allData = [...allData, ...data];
          if (data.length < pageSize) hasMore = false;
          else page++;
        } else hasMore = false;
      }

      const currentMonthSubmissions = allData.filter(sub => {
        const createdAt = safeParseDate(sub.created_at);
        return createdAt >= currentMonthStart && createdAt <= currentMonthEnd;
      });

      const lastMonthApprovedSubmissions = allData.filter(sub => {
        const createdAt = safeParseDate(sub.created_at);
        return createdAt >= lastMonthStart && createdAt <= lastMonthEnd && sub.status === 'approved';
      });

      const monthlyApproved = currentMonthSubmissions.filter(sub => sub.status === 'approved');
      const monthlyTotalValue = monthlyApproved.reduce((sum, sub) => sum + safeParseNumber(sub.gift_card_value), 0);
      let monthlyPaidOutAmount = 0;
      monthlyApproved.forEach(sub => { monthlyPaidOutAmount += calculatePayoutAmount(sub as VoucherSubmission); });

      const lastMonthApprovedValue = lastMonthApprovedSubmissions.reduce((sum, sub) => sum + safeParseNumber(sub.gift_card_value), 0);

      if (mounted.current) {
        setMonthlySubmissionsSummary({
          totalCount: currentMonthSubmissions.length,
          totalValue: monthlyTotalValue,
          monthlyPendingCount: currentMonthSubmissions.filter(sub => sub.status === 'pending').length,
          monthlyApprovedCount: monthlyApproved.length,
          monthlyRejectedCount: currentMonthSubmissions.filter(sub => sub.status === 'rejected').length,
          monthlyUpiCount: currentMonthSubmissions.filter(sub => sub.payment_method === 'UPI').length,
          monthlyBankTransferCount: currentMonthSubmissions.filter(sub => sub.payment_method === 'Bank Transfer').length,
          monthlyPaidOutAmount: monthlyPaidOutAmount,
          monthlyProfit: monthlyTotalValue - monthlyPaidOutAmount,
          monthlyGrowthVsLastMonth: lastMonthApprovedValue > 0 ? parseFloat(((monthlyTotalValue - lastMonthApprovedValue) / lastMonthApprovedValue * 100).toFixed(2)) : (monthlyTotalValue > 0 ? 100 : 0),
        });
      }
    } catch (err: any) {
      console.error("[MonthlySummary] Error fetching monthly summary:", err.message);
    }
  }, [supabase]);

  const fetchDailySummary = useCallback(async (period: Date | 'thisWeek' | 'thisMonth' | 'today') => {
    try {
      const now = new Date();
      let startDate: Date;
      let endDate: Date;

      if (period instanceof Date) ({ startDate, endDate } = getISTPeriodBoundariesUTC('day', period));
      else if (period === 'thisWeek') ({ startDate, endDate } = getISTPeriodBoundariesUTC('week', now));
      else if (period === 'thisMonth') ({ startDate, endDate } = getISTPeriodBoundariesUTC('month', now));
      else ({ startDate, endDate } = getISTPeriodBoundariesUTC('day', now));

      let allData: any[] = [];
      let page = 0;
      const pageSize = 1000;
      let hasMore = true;

      while (hasMore) {
        let query = supabase
          .from('voucher_submissions')
          .select('gift_card_value, brand, status, payment_method, payment_status, phone_number, updated_at', { count: 'exact' })
          .gte('created_at', startDate.toISOString())
          .lte('created_at', endDate.toISOString())
          .range(page * pageSize, (page + 1) * pageSize - 1);
        const { data, error } = await query;
        if (error) throw error;
        if (data && data.length > 0) {
          allData = [...allData, ...data];
          if (data.length < pageSize) hasMore = false;
          else page++;
        } else hasMore = false;
      }

      const dailyBrandCounts: { [brand: string]: number } = {};
      let dailyApprovedCount = 0, dailyRejectedCount = 0, dailyPendingCount = 0, dailyUpiCount = 0, dailyBankTransferCount = 0, dailyPaidOutAmount = 0;

      allData.forEach(sub => {
        dailyBrandCounts[sub.brand] = (dailyBrandCounts[sub.brand] || 0) + 1;
        if (sub.status === 'approved') dailyApprovedCount++;
        else if (sub.status === 'rejected') dailyRejectedCount++;
        else if (sub.status === 'pending') dailyPendingCount++;
        if (sub.payment_method === 'UPI') dailyUpiCount++;
        else if (sub.payment_method === 'Bank Transfer') dailyBankTransferCount++;
        if (sub.payment_status === 'payment_done') dailyPaidOutAmount += calculatePayoutAmount(sub as VoucherSubmission);
      });

      if (mounted.current) {
        setDailySubmissionsSummary({
          totalCount: allData.length,
          totalValue: allData.filter(s => s.status === 'approved').reduce((sum, s) => sum + safeParseNumber(s.gift_card_value), 0),
          dailyBrandCounts,
          dailyApprovedCount,
          dailyRejectedCount,
          dailyPendingCount,
          dailyUpiCount,
          dailyBankTransferCount,
          dailyPaidOutAmount,
        });
      }
    } catch (err: any) {
      console.error("Error fetching daily summary:", err.message);
    }
  }, [supabase]);

  const fetchPendingCountsByBrand = useCallback(async () => {
    try {
      const { data, error } = await supabase.from('voucher_submissions').select('brand, gift_card_value, phone_number, updated_at').eq('status', 'pending');
      if (error) throw error;
      const counts: { [brand: string]: number } = {}, values: { [brand: string]: number } = {};
      data.forEach(sub => {
        counts[sub.brand] = (counts[sub.brand] || 0) + 1;
        values[sub.brand] = (values[sub.brand] || 0) + safeParseNumber(sub.gift_card_value);
      });
      if (mounted.current) {
        setPendingCountsByBrand(counts);
        setPendingValuesByBrand(values);
      }
    } catch (err: any) {
      console.error("Error fetching pending counts:", err.message);
    }
  }, [supabase]);

  const fetchSubmissionById = useCallback(async (id: string): Promise<VoucherSubmission | null> => {
    try {
      const { data, error } = await supabase.from('voucher_submissions').select('*, sell_batches!sell_batch_id(buyer_name)').eq('id', id).single();
      if (error) { if (error.code === 'PGRST116') return null; throw error; }
      return data ? { ...data, expiry_date: safeParseDate(data.expiry_date), created_at: safeParseDate(data.created_at), updated_at: safeParseDate(data.updated_at), display_user_id: data.phone_number ? generateStableUserId(data.phone_number) : 'N/A' } : null;
    } catch (err: any) { throw err; }
  }, [supabase]);

  const fetchUserSubmissionsByPhoneNumber = useCallback(async (phoneNumber: string): Promise<VoucherSubmission[]> => {
    try {
      const { data, error } = await supabase.from('voucher_submissions').select('*, sell_batches!sell_batch_id(buyer_name)').eq('phone_number', phoneNumber).order('created_at', { ascending: false });
      if (error) throw error;
      return data.map((sub: any) => ({ ...sub, expiry_date: safeParseDate(sub.expiry_date), created_at: safeParseDate(sub.created_at), updated_at: safeParseDate(sub.updated_at), display_user_id: sub.phone_number ? generateStableUserId(sub.phone_number) : 'N/A' }));
    } catch (err: any) { return []; }
  }, [supabase]);

  const fetchSellBatches = useCallback(async (): Promise<SellBatch[]> => {
    try {
      const { data: batchesData, error: batchesError } = await supabase.from('sell_batches').select('*, profiles!sell_batches_user_id_fkey(full_name, phone_number)').order('created_at', { ascending: false });
      if (batchesError) throw batchesError;
      const { data: submissionsData, error: submissionsError } = await supabase.from('voucher_submissions').select('id, sell_batch_id, submission_batch_id').or('sell_batch_id.not.is.null,submission_batch_id.not.is.null'); 
      if (submissionsError) throw submissionsError;
      const submissionCounts: { [batchId: string]: number } = {};
      submissionsData.forEach(sub => {
        const bId = sub.sell_batch_id || sub.submission_batch_id;
        if (bId) submissionCounts[bId] = (submissionCounts[bId] || 0) + 1;
      });

      const parsedBatches = batchesData.map((batch: any) => ({ ...batch, created_at: safeParseDate(batch.created_at), total_value: safeParseNumber(batch.total_value), submission_count: submissionCounts[batch.id] || 0 }));
      
      // Calculate pending batches count for notification
      const lastSeenTs = localStorage.getItem('last_seen_batches_ts');
      const lastSeenDate = lastSeenTs ? new Date(parseInt(lastSeenTs)) : new Date(0);
      
      const pendingCount = parsedBatches.filter(b => 
        b.status === 'pending' && 
        b.total_vouchers !== undefined && 
        b.total_vouchers !== null &&
        new Date(b.created_at) > lastSeenDate
      ).length;

      if (mounted.current) setPendingBatchesCount(pendingCount);

      return parsedBatches;
    } catch (err: any) { return []; }
  }, [supabase]);

  const fetchBatchById = useCallback(async (id: string): Promise<SellBatch | null> => {
    try {
      const { data, error } = await supabase.from('sell_batches').select('*, profiles!sell_batches_user_id_fkey(full_name, phone_number)').eq('id', id).single();
      if (error) throw error;
      return { ...data, created_at: safeParseDate(data.created_at), total_value: safeParseNumber(data.total_value), submission_count: 0 };
    } catch (err: any) { return null; }
  }, [supabase]);

  const updateBatchStatus = async (id: string, status: SellBatch['status']) => {
    try {
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      const response = await fetch('/api/update-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': currentSession ? `Bearer ${currentSession.access_token}` : ''
        },
        body: JSON.stringify({
          type: 'batch',
          id,
          status
        })
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || "Failed to update batch status");
      }

      toast.success(`Batch status updated to ${status}.`);
      refreshAllData();
      return true;
    } catch (err: any) { 
      toast.error("Failed to update batch status", { description: err.message });
      return false; 
    }
  };

  const deleteBatch = async (id: string) => {
    try {
      const { error } = await supabase.from('sell_batches').delete().eq('id', id);
      if (error) throw error;
      toast.success("Batch deleted successfully.");
      refreshAllData();
      return true;
    } catch (err: any) {
      toast.error("Failed to delete batch.");
      return false;
    }
  };

  const addSellBatch = async (totalValue: number, submissionIds: string[], buyerName?: string, buyerPhone?: string, adminNotes?: string): Promise<SellBatch | null> => {
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      
      // 1. Determine Prefix from first voucher
      const { data: firstSub } = await supabase.from('voucher_submissions').select('brand').in('id', submissionIds).limit(1).single();
      const brandPrefixes: { [key: string]: string } = {
        "Amazon Pay": "AM",
        "Amazon Shopping": "AM",
        "Flipkart": "FK",
        "Myntra": "MN",
        "JioMart": "JM",
        "Ajio": "AJ",
      };
      const prefix = firstSub ? (brandPrefixes[firstSub.brand] || 'GC') : 'GC';

      // 2. Get next sequence number
      const { count } = await supabase.from('sell_batches').select('*', { count: 'exact', head: true });
      const nextNum = (count || 0) + 16;
      
      // Generate distinct LIQ- prefix for admin liquidation batches
      const customId = `LIQ-${prefix}${nextNum}`;

      const { data, error } = await supabase.from('sell_batches').insert([{ 
        id: customId,
        total_value: totalValue, 
        user_id: sessionData.session?.user?.id, 
        buyer_name: buyerName, 
        buyer_phone: buyerPhone, 
        admin_notes: adminNotes 
      }]).select().single();

      if (error) throw error;
      await supabase.from('voucher_submissions').update({ sell_batch_id: data.id, updated_at: new Date().toISOString() }).in('id', submissionIds);
      refreshAllData();
      return { ...data, created_at: safeParseDate(data.created_at), total_value: safeParseNumber(data.total_value), submission_count: submissionIds.length };
    } catch (err: any) { return null; }
  };

  const refreshAllData = useCallback(() => {
    fetchSubmissions(filtersRef.current, currentPageRef.current, itemsPerPageRef.current);
    fetchDailySummary(currentSelectedPeriod);
    fetchAllSubmissionsSummary();
    fetchMonthlySummary();
    fetchPendingCountsByBrand();
    fetchSellBatches();
  }, [fetchSubmissions, fetchDailySummary, fetchAllSubmissionsSummary, fetchMonthlySummary, fetchPendingCountsByBrand, fetchSellBatches, currentSelectedPeriod]);

  useEffect(() => { if (autoFetch) refreshAllData(); }, [refreshAllData, autoFetch]);

  useEffect(() => {
    const channel = supabase.channel('voucher_submissions_changes').on('postgres_changes', { event: '*', schema: 'public', table: 'voucher_submissions' }, () => { if (autoFetch) refreshAllData(); }).subscribe();
    const sellBatchesChannel = supabase.channel('sell_batches_changes').on('postgres_changes', { event: '*', schema: 'public', table: 'sell_batches' }, () => { if (autoFetch) refreshAllData(); }).subscribe();
    return () => { supabase.removeChannel(channel); supabase.removeChannel(sellBatchesChannel); };
  }, [supabase, refreshAllData, autoFetch]);

  const updateSubmissionsStatus = async (ids: string[], newStatus: VoucherSubmission['status'], subStatus: VoucherSubmission['sub_status'] = null, actualBalance: number | null = null, rejectReason: VoucherSubmission['reject_reason'] = null, adminNotes: string | null = null, paymentStatus: VoucherSubmission['payment_status'] = 'pending_payment', transactionId: string | null = null) => {
    try {
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      const response = await fetch('/api/update-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': currentSession ? `Bearer ${currentSession.access_token}` : ''
        },
        body: JSON.stringify({
          type: 'individual',
          ids,
          status: newStatus,
          sub_status: subStatus,
          actual_balance: actualBalance,
          reject_reason: rejectReason,
          admin_notes: adminNotes,
          payment_status: paymentStatus,
          transaction_id: transactionId
        })
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || "Failed to update status");
      }

      toast.success(`${ids.length} submission(s) marked as ${newStatus}.`);
      if (autoFetch) refreshAllData();
    } catch (err: any) { toast.error("Failed to update status."); }
  };

  const updateStatus = async (id: string, status: VoucherSubmission['status']) => {
    try { await updateSubmissionsStatus([id], status); return true; } catch (err) { return false; }
  };

  const deleteSubmissions = async (idsToDelete: string[]) => {
    try {
      const { error } = await supabase.from('voucher_submissions').delete().in('id', idsToDelete);
      if (error) throw error;
      toast.success(`${idsToDelete.length} submission(s) deleted.`);
      if (autoFetch) refreshAllData();
    } catch (err: any) { toast.error("Failed to delete submissions."); }
  };

  return { submissions, loading, error, totalCount, currentPage, itemsPerPage, fetchSubmissions, submitVoucher, setCurrentPage, setItemsPerPage, updateSubmissionsStatus, updateStatus, deleteSubmissions, allSubmissionsSummary, monthlySubmissionsSummary, dailySubmissionsSummary, fetchDailySummary, fetchSubmissionById, fetchAllFilteredSubmissions, fetchAllSubmissionsSummary, fetchMonthlySummary, pendingCountsByBrand, pendingValuesByBrand, brandSpecificSummary, fetchUserSubmissionsByPhoneNumber, fetchSellBatches, fetchBatchById, updateBatchStatus, deleteBatch, addSellBatch, pendingBatchesCount };
};

// Helper function to get IST boundaries
const getISTPeriodBound = (periodType: 'day' | 'week' | 'month', date: Date) => {
  const IST_OFFSET_MS = 5.5 * 3600000;
  const currentISTDate = new Date(date.getTime() + IST_OFFSET_MS); 

  const istYear = currentISTDate.getUTCFullYear();
  const istMonth = currentISTDate.getUTCMonth();
  const istDayOfMonth = currentISTDate.getUTCDate();
  const istDayOfWeek = currentISTDate.getUTCDay(); 

  let startOfPeriodUTC: Date;
  let endOfPeriodUTC: Date;

  if (periodType === 'day') {
    const startOfDayIST = new Date(Date.UTC(istYear, istMonth, istDayOfMonth, 0, 0, 0, 0));
    startOfPeriodUTC = new Date(startOfDayIST.getTime() - IST_OFFSET_MS);
    const endOfDayIST = new Date(Date.UTC(istYear, istMonth, istDayOfMonth, 23, 59, 59, 999));
    endOfPeriodUTC = new Date(endOfDayIST.getTime() - IST_OFFSET_MS);
  } else if (periodType === 'week') {
    const diffToMonday = (istDayOfWeek === 0) ? -6 : (1 - istDayOfWeek); 
    const startOfWeekDayIST = new Date(Date.UTC(istYear, istMonth, istDayOfMonth + diffToMonday, 0, 0, 0, 0));
    startOfPeriodUTC = new Date(startOfWeekDayIST.getTime() - IST_OFFSET_MS);
    const endOfWeekDayIST = new Date(startOfWeekDayIST.getTime() + 6 * 24 * 3600000); 
    const endOfWeekIST = new Date(Date.UTC(endOfWeekDayIST.getUTCFullYear(), endOfWeekDayIST.getUTCMonth(), endOfWeekDayIST.getUTCDate(), 23, 59, 59, 999));
    endOfPeriodUTC = new Date(endOfWeekIST.getTime() - IST_OFFSET_MS);
  } else { 
    const startOfMonthIST = new Date(Date.UTC(istYear, istMonth, 1, 0, 0, 0, 0));
    startOfPeriodUTC = new Date(startOfMonthIST.getTime() - IST_OFFSET_MS);
    const endOfMonthIST = new Date(Date.UTC(istYear, istMonth + 1, 0, 23, 59, 59, 999)); 
    endOfPeriodUTC = new Date(endOfMonthIST.getTime() - IST_OFFSET_MS);
  }

  return { startDate: startOfPeriodUTC, endDate: endOfPeriodUTC };
};