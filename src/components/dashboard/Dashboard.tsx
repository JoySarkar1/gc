"use client";

import React, { useEffect, useState } from 'react';
import Seo from '@/components/Seo';
import DashboardOverallStats from '@/components/dashboard/DashboardOverallStats';
import DashboardDailyStats from '@/components/dashboard/DashboardDailyStats';
import DashboardSubmissionsTable from '@/components/dashboard/DashboardSubmissionsTable';
import { useVoucherSubmissions } from '@/hooks/useVoucherSubmissions';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { LogOut, Users, BarChart3, IndianRupee } from 'lucide-react'; // Import IndianRupee for Sold Vouchers icon
import { useSupabase } from '@/components/SessionContextProvider';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import DashboardMonthlyStats from '@/components/dashboard/DashboardMonthlyStats'; // New import

const Dashboard: React.FC = () => {
  // Initialize selectedPeriod to 'today' to ensure it's never undefined
  const [selectedPeriod, setSelectedPeriod] = useState<Date | 'thisWeek' | 'thisMonth' | 'today'>('today');
  const {
    allSubmissionsSummary,
    monthlySubmissionsSummary, // Get monthly summary
    dailySubmissionsSummary,
    loading: submissionsLoading,
    error: submissionsError,
  } = useVoucherSubmissions(selectedPeriod); // Pass selectedPeriod to the hook
  const { supabase, session } = useSupabase(); // Get session from context
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!session) {
      toast.error('Failed to log out', { description: 'No active session found.' });
      navigate('/admin', { replace: true });
      return;
    }

    try {
      // Explicitly set the session to ensure Supabase client is aware of it
      await supabase.auth.setSession(session); 

      const { error } = await supabase.auth.signOut();
      if (error) {
        throw error;
      }
      toast.success('Logged out successfully!');
      navigate('/admin', { replace: true });
    } catch (error: any) {
      console.error('Error logging out:', error.message);
      toast.error('Failed to log out', { description: error.message });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 relative">
      <Seo
        title="Dashboard | GC BAZAR"
        description="View overall and daily statistics for gift card submissions on GC BAZAR."
        canonicalUrl="https://www.gcbazar.in/dashboard"
        noindex={true}
      />
      {/* Top-right logout button */}
      <div className="absolute top-4 right-4 md:top-8 md:right-16 z-30">
        <Button
          variant="outline"
          onClick={handleLogout}
          className={cn(
            "flex items-center gap-2",
            isMobile && "h-8 w-8 p-0"
          )}
        >
          <LogOut className="h-4 w-4" />
          {!isMobile && "Logout"}
        </Button>
      </div>

      {/* Top-left navigation buttons */}
      <div className="absolute top-4 left-4 md:top-8 md:left-16 z-30 flex space-x-2">
        <Link to="/admin/dashboard/gc-users">
          <Button
            variant="outline"
            className={cn(
              "flex items-center gap-2",
              isMobile && "h-8 w-8 p-0"
            )}
          >
            <Users className="h-4 w-4" />
            {!isMobile && "GC Users"}
          </Button>
        </Link>
        <Link to="/admin/dashboard/detailed-stats">
          <Button
            variant="outline"
            className={cn(
              "flex items-center gap-2",
              isMobile && "h-8 w-8 p-0"
            )}
          >
            <BarChart3 className="h-4 w-4" />
            {!isMobile && "Detailed Stats"}
          </Button>
        </Link>
        {/* New: Sold Vouchers Button */}
        <Link to="/admin/dashboard/sold-vouchers">
          <Button
            variant="outline"
            className={cn(
              "flex items-center gap-2",
              isMobile && "h-8 w-8 p-0"
            )}
          >
            <IndianRupee className="h-4 w-4" />
            {!isMobile && "Sold Vouchers"}
          </Button>
        </Link>
      </div>

      <div className="px-0 md:px-12 py-8 md:py-16"> {/* Changed px-4 to px-0 for mobile full screen */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">Dashboard</h1>
          <p className="text-base md:text-lg text-gray-600">
            Overview of gift card submissions and statistics.
          </p>
        </div>

        {submissionsLoading ? (
          <div className="text-center py-12 text-gray-500 text-lg">Loading dashboard data...</div>
        ) : submissionsError ? (
          <div className="text-center py-12 text-red-600 text-lg">Error loading data: {submissionsError}</div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <DashboardDailyStats
                dailySummary={dailySubmissionsSummary}
                selectedPeriod={selectedPeriod}
                setSelectedPeriod={setSelectedPeriod}
                isMobile={isMobile}
              />
              {/* Replaced DashboardOverallStats with DashboardMonthlyStats */}
              <DashboardMonthlyStats monthlySummary={monthlySubmissionsSummary} />
            </div>

            <DashboardSubmissionsTable />
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;