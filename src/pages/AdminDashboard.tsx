"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Seo from '@/components/Seo';
import AdminAuthGuard from '@/components/AdminAuthGuard';
import LoadingSpinner from '@/components/LoadingSpinner';
import { 
  ArrowLeft, CheckCircle2, XCircle, Clock, Search, 
  Filter, RefreshCw, MoreVertical, ExternalLink, 
  Copy, Check, Loader2, AlertCircle, IndianRupee,
  ChevronDown, Smartphone, User, Calendar, Hash
} from 'lucide-react';
import { useVoucherSubmissions, VoucherSubmission } from '@/hooks/useVoucherSubmissions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from 'sonner';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const AdminDashboard: React.FC = () => {
  // Fixed: Changed updateSubmissionStatus to updateStatus
  const { submissions, loading, updateStatus, fetchSubmissions } = useVoucherSubmissions();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchSubmissions();
    setIsRefreshing(false);
    toast.success("Dashboard updated");
  };

  const handleStatusChange = async (id: string, newStatus: 'pending' | 'approved' | 'rejected') => {
    setProcessingId(id);
    try {
      // Fixed: Using updateStatus instead of updateSubmissionStatus
      const success = await updateStatus(id, newStatus);
      if (success) {
        toast.success(`Status updated to ${newStatus}`);
      } else {
        toast.error("Failed to update status");
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setProcessingId(null);
    }
  };

  const filteredSubmissions = submissions.filter(sub => {
    const matchesSearch = 
      sub.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sub.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sub.user_id.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || sub.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  if (loading && !isRefreshing) return <LoadingSpinner />;

  return (
    <AdminAuthGuard>
      {/* Fixed: Added missing description prop */}
      <Seo 
        title="Admin Dashboard | GC BAZAR" 
        description="Manage and verify gift card submissions from the admin panel."
        noindex={true} 
      />
      
      <div className="min-h-screen bg-slate-50 pb-20">
        {/* Header */}
        <header className="sticky top-0 z-30 w-full bg-white border-b border-slate-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link to="/" className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                <ArrowLeft className="h-5 w-5 text-slate-600" />
              </Link>
              <h1 className="text-xl font-black text-slate-900 tracking-tight">Submissions</h1>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleRefresh} 
              disabled={isRefreshing}
              className="rounded-full"
            >
              <RefreshCw className={cn("h-5 w-5 text-primary", isRefreshing && "animate-spin")} />
            </Button>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
          {/* Filters Bar */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input 
                placeholder="Search by ID, Brand..." 
                className="pl-10 bg-white border-slate-200 rounded-xl h-11"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[180px] bg-white border-slate-200 rounded-xl h-11 font-bold">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-primary" />
                  <SelectValue placeholder="Filter Status" />
                </div>
              </SelectTrigger>
              <SelectContent className="rounded-xl border-slate-100 shadow-xl">
                <SelectItem value="all" className="font-bold">All Status</SelectItem>
                <SelectItem value="pending" className="font-bold text-amber-600">Pending</SelectItem>
                <SelectItem value="approved" className="font-bold text-green-600">Approved</SelectItem>
                <SelectItem value="rejected" className="font-bold text-red-600">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Submissions List - Mobile Optimized */}
          <div className="space-y-4">
            {filteredSubmissions.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
                <Clock className="h-12 w-12 text-slate-200 mx-auto mb-4" />
                <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">No submissions found</p>
              </div>
            ) : (
              filteredSubmissions.map((sub) => (
                <Card key={sub.id} className="overflow-hidden border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow bg-white">
                  <div className="p-4 md:p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="font-black text-[10px] uppercase tracking-tighter border-slate-200">
                            {sub.brand}
                          </Badge>
                          <span className="text-[10px] font-bold text-slate-400">#{sub.id.slice(0, 8)}</span>
                        </div>
                        <h3 className="text-lg font-black text-slate-900 flex items-center gap-1">
                          <IndianRupee className="h-4 w-4" />
                          {sub.gift_card_value.toLocaleString()}
                        </h3>
                      </div>
                      
                      {/* STATUS UPDATE SELECTOR - MOBILE OPTIMIZED */}
                      <div className="relative min-w-[130px]">
                        {processingId === sub.id ? (
                          <div className="h-10 flex items-center justify-center bg-slate-50 rounded-xl border border-slate-100">
                            <Loader2 className="h-5 w-5 text-primary animate-spin" />
                          </div>
                        ) : (
                          <Select 
                            defaultValue={sub.status} 
                            onValueChange={(val: any) => handleStatusChange(sub.id, val)}
                          >
                            <SelectTrigger className={cn(
                              "h-10 rounded-xl font-black text-[11px] uppercase tracking-widest border-none shadow-sm",
                              sub.status === 'pending' && "bg-amber-50 text-amber-700",
                              sub.status === 'approved' && "bg-green-50 text-green-700",
                              sub.status === 'rejected' && "bg-red-50 text-red-700"
                            )}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent position="popper" className="rounded-xl border-slate-100 shadow-2xl z-50">
                              <SelectItem value="pending" className="font-black text-[11px] uppercase text-amber-600 focus:bg-amber-50">Pending</SelectItem>
                              <SelectItem value="approved" className="font-black text-[11px] uppercase text-green-600 focus:bg-green-50">Approve</SelectItem>
                              <SelectItem value="rejected" className="font-black text-[11px] uppercase text-red-600 focus:bg-red-50">Reject</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-50">
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-slate-100 rounded-lg">
                            <Hash className="h-4 w-4 text-slate-500" />
                          </div>
                          <div className="flex-1 overflow-hidden">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Voucher Code</p>
                            <p className="text-xs font-mono font-bold text-slate-700 truncate">{sub.voucher_code}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-slate-100 rounded-lg">
                            <Calendar className="h-4 w-4 text-slate-500" />
                          </div>
                          <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Submitted On</p>
                            <p className="text-xs font-bold text-slate-700">{format(new Date(sub.created_at), 'dd MMM yyyy, HH:mm')}</p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-slate-100 rounded-lg">
                            <User className="h-4 w-4 text-slate-500" />
                          </div>
                          <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">User ID</p>
                            <p className="text-xs font-bold text-slate-700">{sub.user_id.slice(0, 12)}...</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 pt-1">
                          <Button variant="outline" size="sm" className="flex-1 h-9 rounded-lg text-[10px] font-black uppercase tracking-widest border-slate-200 hover:bg-primary hover:text-white transition-all" asChild>
                            <Link to={`/admin/submissions/${sub.id}`}>
                              View Details <ExternalLink className="ml-2 h-3 w-3" />
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </main>
      </div>
    </AdminAuthGuard>
  );
};

export default AdminDashboard;