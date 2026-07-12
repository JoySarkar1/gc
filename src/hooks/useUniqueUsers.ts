import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { VoucherSubmission } from './useVoucherSubmissions';
import { calculatePayoutAmount } from '@/utils/submissionUtils';
import { generateStableUserId } from '@/utils/idGenerator';

export interface UniqueUser {
  id: string;
  userId: string;
  phone_number: string;
  full_name: string;
  email?: string;
  account_status: 'active' | 'banned';
  total_amount_sold: number;
  submission_count: number;
  brand_submission_counts: { [brand: string]: number };
  hasApprovedSubmissions: boolean;
  total_paid_out_amount: number;
}

export const useUniqueUsers = () => {
  const [uniqueUsers, setUniqueUsers] = useState<UniqueUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUniqueUsersData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch profiles
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*');

      if (profilesError) throw profilesError;

      // 2. Fetch ALL submissions (handling the 1000 row limit)
      let allSubmissions: any[] = [];
      let page = 0;
      const pageSize = 1000;
      let hasMore = true;

      while (hasMore) {
        const { data, error: subsError } = await supabase
          .from('voucher_submissions')
          .select('user_id, phone_number, gift_card_value, brand, status, payment_status')
          .range(page * pageSize, (page + 1) * pageSize - 1);

        if (subsError) throw subsError;
        if (data && data.length > 0) {
          allSubmissions = [...allSubmissions, ...data];
          if (data.length < pageSize) hasMore = false;
          else page++;
        } else {
          hasMore = false;
        }
      }

      const userAggregationMap = new Map<string, any>();

      allSubmissions.forEach((sub) => {
        const key = sub.user_id || `anon-${sub.phone_number}`;
        if (!userAggregationMap.has(key)) {
          userAggregationMap.set(key, {
            total_amount_sold: 0,
            submission_count: 0,
            brand_submission_counts: {},
            hasApprovedSubmissions: false,
            total_paid_out_amount: 0,
          });
        }

        const agg = userAggregationMap.get(key);
        agg.total_amount_sold += (sub.gift_card_value || 0);
        agg.submission_count += 1;
        if (sub.brand) {
          agg.brand_submission_counts[sub.brand] = (agg.brand_submission_counts[sub.brand] || 0) + 1;
        }
        if (sub.status === 'approved') {
          agg.hasApprovedSubmissions = true;
          if (sub.payment_status === 'payment_done') {
            agg.total_paid_out_amount += calculatePayoutAmount(sub as VoucherSubmission);
          }
        }
      });

      const combined: UniqueUser[] = profiles.map(p => {
        const agg = userAggregationMap.get(p.id) || { total_amount_sold: 0, submission_count: 0, brand_submission_counts: {}, hasApprovedSubmissions: false, total_paid_out_amount: 0 };
        userAggregationMap.delete(p.id);
        return {
          id: p.id,
          userId: generateStableUserId(p.phone_number || p.id),
          full_name: p.full_name || 'N/A',
          email: p.email,
          phone_number: p.phone_number || 'N/A',
          account_status: p.account_status || 'active',
          ...agg
        };
      });

      // Add remaining anonymous users
      userAggregationMap.forEach((agg, key) => {
        if (key.startsWith('anon-')) {
          const phone = key.replace('anon-', '');
          combined.push({
            id: key,
            userId: generateStableUserId(phone),
            full_name: 'Guest User',
            phone_number: phone,
            account_status: 'active',
            ...agg
          });
        }
      });

      setUniqueUsers(combined.sort((a, b) => b.total_amount_sold - a.total_amount_sold));
    } catch (err: any) {
      console.error("Fetch error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUniqueUsersData();
  }, [fetchUniqueUsersData]);

  return { uniqueUsers, loading, error, fetchUniqueUsersData };
};