import React, { useEffect, useState } from 'react';
import Seo from '@/components/Seo';
import DashboardOverallStats from '@/components/dashboard/DashboardOverallStats';
import DashboardDailyStats from '@/components/dashboard/DashboardDailyStats';
import DashboardSubmissionsTable from '@/components/dashboard/DashboardSubmissionsTable';
import { useVoucherSubmissions } from '@/hooks/useVoucherSubmissions';
import { Button } from '@/components/ui/button';
import { LogOut, Users, BarChart3, IndianRupee, LayoutDashboard, Settings, UserPlus, ListChecks, Layers } from 'lucide-react';
import { useSupabase } from '@/components/SessionContextProvider';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import DashboardMonthlyStats from '@/components/dashboard/DashboardMonthlyStats';

const Dashboard: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<Date | 'thisWeek' | 'thisMonth' | 'today'>('today');
  const {
    monthlySubmissionsSummary,
    dailySubmissionsSummary,
    loading: submissionsLoading,
    error: submissionsError,
    submissions, 
    pendingBatchesCount,
  } = useVoucherSubmissions(selectedPeriod);
  const { supabase, session } = useSupabase();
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
      navigate('/admin', { replace: true });
      return;
    }
    try {
      await supabase.auth.setSession(session); 
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      toast.success('Logged out successfully!');
      navigate('/admin', { replace: true });
    } catch (error: any) {
      console.error('Error logging out:', error.message);
      toast.error('Failed to log out');
    }
  };

  const isInitialLoading = submissionsLoading && submissions.length === 0;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Seo
        title="Admin Dashboard | GC BAZAR"
        description="Admin control panel for GC BAZAR."
        noindex={true}
      />

      {/* Modern Admin Header */}
      <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200 shadow-sm">
        <div className="w-full max-w-[1800px] mx-auto px-4 md:px-8 h-16 md:h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-primary/10 rounded-xl">
              <LayoutDashboard className="h-7 w-7 text-primary" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Admin Panel</h1>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest hidden sm:block">GC BAZAR Management</p>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            <nav className="hidden md:flex items-center gap-3 mr-4">
              <Link to="/admin/dashboard/gc-users">
                <Button variant="ghost" size="sm" className="font-bold text-sm text-slate-600 hover:text-primary hover:bg-slate-50 gap-2">
                  <Users className="h-5 w-5" /> Users
                </Button>
              </Link>
              <Link to="/admin/dashboard/batches">
                <Button variant="ghost" size="sm" className="relative font-bold text-sm text-slate-600 hover:text-primary hover:bg-slate-50 gap-2 overflow-visible">
                  <Layers className="h-5 w-5" /> Bulk Batches
                  {pendingBatchesCount > 0 && (
                    <span className="absolute -top-1.5 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-[10px] font-black text-white shadow-md animate-in zoom-in duration-300 ring-2 ring-white">
                      {pendingBatchesCount}
                    </span>
                  )}
                </Button>
              </Link>
              <Link to="/admin/dashboard/detailed-stats">
                <Button variant="ghost" size="sm" className="font-bold text-sm text-slate-600 hover:text-primary hover:bg-slate-50 gap-2">
                  <BarChart3 className="h-5 w-5" /> Stats
                </Button>
              </Link>
              <Link to="/admin/dashboard/sold-vouchers">
                <Button variant="ghost" size="sm" className="font-bold text-sm text-slate-600 hover:text-primary hover:bg-slate-50 gap-2">
                  <IndianRupee className="h-5 w-5" /> Sold
                </Button>
              </Link>
            </nav>
            
            <Button
              variant="outline"
              size={isMobile ? "icon" : "default"}
              onClick={handleLogout}
              className="font-bold text-sm text-red-600 border-red-100 hover:bg-red-50 hover:text-red-700 rounded-xl"
            >
              <LogOut className="h-5 w-5" />
              {!isMobile && <span className="ml-2">Logout</span>}
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Bar */}
      {isMobile && (
        <div className="bg-white border-b border-slate-200 px-4 py-2 flex justify-around">
          <Link to="/admin/dashboard/gc-users" className="flex flex-col items-center p-2">
            <Users className="h-6 w-6 text-slate-500" />
            <span className="text-[10px] font-bold text-slate-500 uppercase mt-1">Users</span>
          </Link>
          <Link to="/admin/dashboard/batches" className="relative flex flex-col items-center p-2 overflow-visible">
            <Layers className="h-6 w-6 text-slate-500" />
            {pendingBatchesCount > 0 && (
              <span className="absolute top-0.5 right-1 flex h-4.5 w-4.5 min-w-[18px] items-center justify-center rounded-full bg-red-600 text-[9px] font-black text-white shadow-sm ring-2 ring-white">
                {pendingBatchesCount}
              </span>
            )}
            <span className="text-[10px] font-bold text-slate-500 uppercase mt-1">Batches</span>
          </Link>
          <Link to="/admin/dashboard/detailed-stats" className="flex flex-col items-center p-2">
            <BarChart3 className="h-6 w-6 text-slate-500" />
            <span className="text-[10px] font-bold text-slate-500 uppercase mt-1">Stats</span>
          </Link>
          <Link to="/admin/dashboard/sold-vouchers" className="flex flex-col items-center p-2">
            <IndianRupee className="h-6 w-6 text-slate-500" />
            <span className="text-[10px] font-bold text-slate-500 uppercase mt-1">Sold</span>
          </Link>
        </div>
      )}

      <main className="flex-grow w-full max-w-[1800px] mx-auto px-4 md:px-8 py-8">
        {isInitialLoading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-base font-bold text-slate-400 uppercase tracking-widest">Initializing Dashboard...</p>
          </div>
        ) : submissionsError ? (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-8 text-center">
            <h2 className="text-2xl font-bold text-red-700 mb-2">Connection Error</h2>
            <p className="text-red-600/80 mb-4">{submissionsError}</p>
            <Button onClick={() => window.location.reload()} variant="outline" className="border-red-200 text-red-700 hover:bg-red-100">Retry Connection</Button>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <DashboardDailyStats
                dailySummary={dailySubmissionsSummary}
                selectedPeriod={selectedPeriod}
                setSelectedPeriod={setSelectedPeriod}
                isMobile={isMobile}
              />
              <DashboardMonthlyStats monthlySummary={monthlySubmissionsSummary} />
            </div>

            {/* Submissions Table Section */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
              <DashboardSubmissionsTable />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;