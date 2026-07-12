"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Seo from '@/components/Seo';
import AdminAuthGuard from '@/components/AdminAuthGuard';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  ArrowLeft, IndianRupee, ChevronDown, RefreshCw, Package, 
  Calendar as CalendarIcon, Hash, ExternalLink, User, Phone, Plus, Trash2, 
  MessageSquare, Loader2, Users, History, TrendingUp, Wallet,
  ShieldCheck, BarChart3, CheckCircle2, Search, MoreVertical, Filter, CalendarDays
} from 'lucide-react';
import { useVoucherSubmissions, SellBatch, VoucherSubmission } from '@/hooks/useVoucherSubmissions';
import { useBuyers } from '@/hooks/useBuyers';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { format, isSameDay, isSameMonth, isSameWeek, startOfDay, startOfMonth, startOfWeek } from 'date-fns';
import { cn } from '@/lib/utils';
import CopyToClipboard from '@/components/CopyToClipboard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabase';

type DatePeriod = 'today' | 'thisWeek' | 'thisMonth' | 'overall' | Date;

const SoldVouchers: React.FC = () => {
  const { fetchSellBatches, fetchSubmissions } = useVoucherSubmissions();
  const { buyers, loading: loadingBuyers, addBuyer, deleteBuyer } = useBuyers();
  
  const [sellBatches, setSellBatches] = useState<SellBatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedBatchId, setExpandedBatchId] = useState<string | null>(null);
  const [loadingBatchSubmissions, setLoadingBatchSubmissions] = useState(false);
  const [batchSubmissionsMap, setBatchSubmissionsMap] = useState<Map<string, VoucherSubmission[]>>(new Map());
  
  // Filter States
  const [batchSearchQuery, setBatchSearchQuery] = useState('');
  const [selectedPeriod, setSelectedPeriod] = useState<DatePeriod>('overall');
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);

  // New state for approved values per batch
  const [approvedValuesMap, setApprovedValuesMap] = useState<Map<string, number>>(new Map());

  // Buyer Add State
  const [isAddBuyerOpen, setIsAddBuyerOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [isSubmittingBuyer, setIsSubmittingBuyer] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const batches = await fetchSellBatches();
      // Filter to only show admin liquidation batches (those starting with LIQ-)
      setSellBatches(batches.filter(b => b.id.startsWith('LIQ-')));

      const { data: approvedSubs, error: subsError } = await supabase
        .from('voucher_submissions')
        .select('sell_batch_id, gift_card_value')
        .eq('status', 'approved')
        .not('sell_batch_id', 'is', null);

      if (subsError) throw subsError;

      const valMap = new Map<string, number>();
      approvedSubs?.forEach(sub => {
        const current = valMap.get(sub.sell_batch_id) || 0;
        valMap.set(sub.sell_batch_id, current + Number(sub.gift_card_value));
      });
      setApprovedValuesMap(valMap);

    } catch (err: any) {
      console.error("Error loading liquidation data:", err.message);
      setError("Failed to load liquidation data.");
    } finally {
      setLoading(false);
    }
  }, [fetchSellBatches]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredBatches = useMemo(() => {
    let filtered = sellBatches;

    // 1. Apply Date Filter
    if (selectedPeriod !== 'overall') {
      const now = new Date();
      filtered = filtered.filter(batch => {
        const batchDate = new Date(batch.created_at);
        if (selectedPeriod === 'today') return isSameDay(batchDate, now);
        if (selectedPeriod === 'thisWeek') return isSameWeek(batchDate, now, { weekStartsOn: 1 });
        if (selectedPeriod === 'thisMonth') return isSameMonth(batchDate, now);
        if (selectedPeriod instanceof Date) return isSameDay(batchDate, selectedPeriod);
        return true;
      });
    }

    // 2. Apply Search Filter
    if (batchSearchQuery.trim()) {
      const query = batchSearchQuery.toLowerCase();
      filtered = filtered.filter(batch => 
        batch.id.toLowerCase().includes(query) ||
        batch.buyer_name?.toLowerCase().includes(query) ||
        batch.buyer_phone?.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [sellBatches, batchSearchQuery, selectedPeriod]);

  const buyerStats = useMemo(() => {
    const stats = new Map<string, { totalApproved: number; batchCount: number }>();
    
    sellBatches.forEach(batch => {
      const buyerKey = batch.buyer_phone || 'Direct';
      const current = stats.get(buyerKey) || { totalApproved: 0, batchCount: 0 };
      const approvedVal = approvedValuesMap.get(batch.id) || 0;
      
      stats.set(buyerKey, {
        totalApproved: current.totalApproved + approvedVal,
        batchCount: current.batchCount + 1
      });
    });
    
    return stats;
  }, [sellBatches, approvedValuesMap]);

  const handleToggleExpand = useCallback(async (batchId: string) => {
    if (expandedBatchId === batchId) {
      setExpandedBatchId(null);
    } else {
      setExpandedBatchId(batchId);
      setLoadingBatchSubmissions(true);
      try {
        if (!batchSubmissionsMap.has(batchId)) {
          const submissions = await fetchSubmissions({ sellBatchId: batchId }, 1, 1000);
          setBatchSubmissionsMap(prev => new Map(prev).set(batchId, submissions));
        }
      } catch (err: any) {
        console.error("Error fetching submissions for batch:", err.message);
      } finally {
        setLoadingBatchSubmissions(false);
      }
    }
  }, [expandedBatchId, fetchSubmissions, batchSubmissionsMap]);

  const handleAddBuyer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newPhone) return;
    setIsSubmittingBuyer(true);
    const success = await addBuyer(newName, newPhone);
    setIsSubmittingBuyer(false);
    if (success) {
      setNewName('');
      setNewPhone('');
      setIsAddBuyerOpen(false);
    }
  };

  const totalApprovedSoldValue = filteredBatches.reduce((sum, b) => sum + (approvedValuesMap.get(b.id) || 0), 0);
  const totalVouchersSold = filteredBatches.reduce((sum, b) => sum + b.submission_count, 0);

  const getPeriodLabel = () => {
    if (selectedPeriod === 'today') return 'Today';
    if (selectedPeriod === 'thisWeek') return 'This Week';
    if (selectedPeriod === 'thisMonth') return 'This Month';
    if (selectedPeriod === 'overall') return 'Overall';
    if (selectedPeriod instanceof Date) return format(selectedPeriod, 'dd MMM yyyy');
    return 'Select Period';
  };

  if (loading) return <LoadingSpinner />;

  return (
    <AdminAuthGuard>
      <Seo title="Sold Vouchers & Buyers | GC BAZAR Admin" description="Manage sold voucher batches and liquidation partners." noindex={true} />
      
      <div className="min-h-screen bg-slate-50 flex flex-col">
        {/* Modern Header */}
        <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200 shadow-sm">
          <div className="w-full max-w-[1800px] mx-auto px-4 md:px-8 h-16 md:h-20 flex items-center justify-between">
            <div className="flex items-center gap-3 md:gap-4">
              <Link to="/admin/dashboard" className="p-2 bg-primary/10 rounded-xl hover:bg-primary/20 transition-colors">
                <ArrowLeft className="h-5 w-5 md:h-6 md:w-6 text-primary" />
              </Link>
              <div>
                <h1 className="text-lg md:text-2xl font-black text-slate-900 tracking-tight">Liquidation Hub</h1>
                <p className="text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest hidden sm:block">Partners & Batch History</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button onClick={loadData} variant="outline" size="icon" className="rounded-xl h-9 w-9 md:h-10 md:w-10 border-slate-200 hover:bg-slate-50">
                <RefreshCw className="h-4 w-4 text-slate-600" />
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-grow w-full max-w-[1800px] mx-auto px-4 md:px-8 py-6 md:py-8">
          {/* Summary Cards - Responsive Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-8">
            <Card className="shadow-sm border-slate-200 rounded-2xl md:rounded-3xl overflow-hidden bg-white">
              <CardContent className="p-4 md:p-6 flex items-center gap-4 md:gap-5">
                <div className="p-3 md:p-4 bg-green-50 rounded-xl md:rounded-2xl">
                  <TrendingUp className="h-6 w-6 md:h-8 md:w-8 text-green-600" />
                </div>
                <div>
                  <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] mb-0.5 md:mb-1">Total Sold ({getPeriodLabel()})</p>
                  <p className="text-xl md:text-3xl font-black text-slate-900 tracking-tight">₹{totalApprovedSoldValue.toLocaleString()}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border-slate-200 rounded-2xl md:rounded-3xl overflow-hidden bg-white">
              <CardContent className="p-4 md:p-6 flex items-center gap-4 md:gap-5">
                <div className="p-3 md:p-4 bg-blue-50 rounded-xl md:rounded-2xl">
                  <Package className="h-6 w-6 md:h-8 md:w-8 text-blue-600" />
                </div>
                <div>
                  <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] mb-0.5 md:mb-1">Vouchers Exported</p>
                  <p className="text-xl md:text-3xl font-black text-slate-900 tracking-tight">{totalVouchersSold.toLocaleString()}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm border-slate-200 rounded-2xl md:rounded-3xl overflow-hidden bg-white sm:col-span-2 lg:col-span-1">
              <CardContent className="p-4 md:p-6 flex items-center gap-4 md:gap-5">
                <div className="p-3 md:p-4 bg-purple-50 rounded-xl md:rounded-2xl">
                  <Users className="h-6 w-6 md:h-8 md:w-8 text-purple-600" />
                </div>
                <div>
                  <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] mb-0.5 md:mb-1">Active Partners</p>
                  <p className="text-xl md:text-3xl font-black text-slate-900 tracking-tight">{buyers.length}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="batches" className="space-y-6 md:space-y-8">
            <div className="flex justify-center">
              <TabsList className="bg-white border border-slate-200 p-1 h-12 md:h-14 rounded-xl md:rounded-2xl shadow-sm w-full max-w-md">
                <TabsTrigger value="batches" className="flex-1 rounded-lg md:rounded-xl font-black text-[10px] md:text-xs uppercase tracking-widest data-[state=active]:bg-primary data-[state=active]:text-white transition-all">
                  <History className="w-3.5 h-3.5 md:w-4 md:h-4 mr-1.5 md:mr-2" /> History
                </TabsTrigger>
                <TabsTrigger value="buyers" className="flex-1 rounded-lg md:rounded-xl font-black text-[10px] md:text-xs uppercase tracking-widest data-[state=active]:bg-primary data-[state=active]:text-white transition-all">
                  <Users className="w-3.5 h-3.5 md:w-4 md:h-4 mr-1.5 md:mr-2" /> Partners
                </TabsTrigger>
              </TabsList>
            </div>

            {/* --- BATCH HISTORY CONTENT --- */}
            <TabsContent value="batches" className="space-y-4 md:space-y-6 outline-none">
              {/* Search & Date Filter Bar */}
              <div className="bg-white p-3 md:p-4 rounded-xl md:rounded-2xl shadow-sm border border-slate-200 flex flex-col sm:flex-row items-center gap-3 md:gap-4">
                <div className="relative flex-grow w-full">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 md:h-5 md:w-5 text-slate-400" />
                  <Input
                    type="text"
                    placeholder="Search Batch, Buyer or Phone..."
                    value={batchSearchQuery}
                    onChange={(e) => setBatchSearchQuery(e.target.value)}
                    className="pl-9 md:pl-10 h-10 md:h-12 rounded-lg md:rounded-xl border-slate-100 focus:ring-primary w-full text-sm"
                  />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Popover open={isDatePickerOpen} onOpenChange={setIsDatePickerOpen}>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="h-10 md:h-12 rounded-lg md:rounded-xl border-slate-100 font-bold text-xs gap-2 w-full sm:w-auto justify-start">
                        <CalendarDays className="h-4 w-4 text-primary" />
                        {getPeriodLabel()}
                        <ChevronDown className="h-3 w-3 ml-auto opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-3 rounded-2xl shadow-2xl border-slate-100" align="center">
                      <div className="space-y-1">
                        <div className="grid grid-cols-2 gap-1 mb-2">
                          <Button variant="ghost" className={cn("justify-start font-bold text-[10px] uppercase tracking-widest rounded-xl h-9", selectedPeriod === 'today' && "bg-primary/5 text-primary")} onClick={() => { setSelectedPeriod('today'); setIsDatePickerOpen(false); }}>Today</Button>
                          <Button variant="ghost" className={cn("justify-start font-bold text-[10px] uppercase tracking-widest rounded-xl h-9", selectedPeriod === 'thisWeek' && "bg-primary/5 text-primary")} onClick={() => { setSelectedPeriod('thisWeek'); setIsDatePickerOpen(false); }}>This Week</Button>
                          <Button variant="ghost" className={cn("justify-start font-bold text-[10px] uppercase tracking-widest rounded-xl h-9", selectedPeriod === 'thisMonth' && "bg-primary/5 text-primary")} onClick={() => { setSelectedPeriod('thisMonth'); setIsDatePickerOpen(false); }}>This Month</Button>
                          <Button variant="ghost" className={cn("justify-start font-bold text-[10px] uppercase tracking-widest rounded-xl h-9", selectedPeriod === 'overall' && "bg-primary/5 text-primary")} onClick={() => { setSelectedPeriod('overall'); setIsDatePickerOpen(false); }}>Overall</Button>
                        </div>
                        <div className="h-px bg-slate-100 my-2" />
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-2 mb-2">Pick Specific Date</p>
                        <Calendar
                          mode="single"
                          selected={selectedPeriod instanceof Date ? selectedPeriod : undefined}
                          onSelect={(date) => { if (date) { setSelectedPeriod(date); setIsDatePickerOpen(false); } }}
                          initialFocus
                          className="rounded-xl border border-slate-100"
                        />
                      </div>
                    </PopoverContent>
                  </Popover>
                  
                  {(batchSearchQuery || selectedPeriod !== 'overall') && (
                    <Button variant="ghost" size="sm" onClick={() => { setBatchSearchQuery(''); setSelectedPeriod('overall'); }} className="text-red-500 font-black text-[10px] uppercase tracking-widest hover:bg-red-50">Reset</Button>
                  )}
                </div>
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block">
                <Card className="shadow-sm border-slate-200 rounded-3xl overflow-hidden bg-white">
                  <CardHeader className="border-b border-slate-50 px-6 py-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg font-black text-slate-800 tracking-tight">Exported Batches</CardTitle>
                        <CardDescription className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">History of all vouchers sent to buyers</CardDescription>
                      </div>
                      <Badge variant="outline" className="font-black text-[10px] uppercase tracking-widest border-slate-200 px-3 py-1">
                        {filteredBatches.length} Batches
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader className="bg-slate-50/50">
                          <TableRow className="hover:bg-transparent border-b border-slate-100">
                            <TableHead className="text-[11px] font-black uppercase tracking-widest text-slate-400 px-6">Batch ID</TableHead>
                            <TableHead className="text-[11px] font-black uppercase tracking-widest text-slate-400 px-6">Buyer Details</TableHead>
                            <TableHead className="text-[11px] font-black uppercase tracking-widest text-slate-400 px-6">Timestamp</TableHead>
                            <TableHead className="text-[11px] font-black uppercase tracking-widest text-slate-400 px-6 text-right">Approved Value</TableHead>
                            <TableHead className="text-[11px] font-black uppercase tracking-widest text-slate-400 px-6 text-center">Items</TableHead>
                            <TableHead className="text-[11px] font-black uppercase tracking-widest text-slate-400 px-6 text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredBatches.map((batch) => (
                            <React.Fragment key={batch.id}>
                              <TableRow className="group hover:bg-slate-50/50 border-b border-slate-50 transition-colors">
                                <TableCell className="px-6">
                                  <CopyToClipboard textToCopy={batch.id}>
                                    <span className="text-xs font-black text-slate-900">{batch.id}</span>
                                  </CopyToClipboard>
                                </TableCell>
                                <TableCell className="px-6">
                                  {batch.buyer_name ? (
                                    <div className="flex flex-col">
                                      <span className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                                        <User className="h-3.5 w-3.5 text-primary" /> {batch.buyer_name}
                                      </span>
                                      <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1.5">
                                        <Phone className="h-3 w-3" /> {batch.buyer_phone}
                                      </span>
                                    </div>
                                  ) : (
                                    <Badge variant="secondary" className="bg-slate-100 text-slate-400 text-[9px] font-black uppercase">Direct Export</Badge>
                                  )}
                                </TableCell>
                                <TableCell className="px-6">
                                  <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                                    <CalendarIcon className="h-3.5 w-3.5" />
                                    {format(batch.created_at, 'dd/MM/yy HH:mm')}
                                  </div>
                                </TableCell>
                                <TableCell className="px-6 text-right">
                                  <div className="flex flex-col items-end">
                                    <span className="text-sm font-black text-green-600">₹{(approvedValuesMap.get(batch.id) || 0).toLocaleString()}</span>
                                    <span className="text-[9px] font-bold text-slate-400 uppercase">Total: ₹{batch.total_value.toLocaleString()}</span>
                                  </div>
                                </TableCell>
                                <TableCell className="px-6 text-center">
                                  <Badge className="rounded-lg font-bold text-[11px] bg-blue-50 text-blue-600 border-none">
                                    {batch.submission_count} Vouchers
                                  </Badge>
                                </TableCell>
                                <TableCell className="px-6 text-right">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleToggleExpand(batch.id)}
                                    className={cn("h-9 w-9 rounded-xl transition-all", expandedBatchId === batch.id ? "bg-primary text-white" : "hover:bg-slate-100")}
                                  >
                                    <ChevronDown className={cn("h-4 w-4 transition-transform duration-300", expandedBatchId === batch.id && "rotate-180")} />
                                  </Button>
                                </TableCell>
                              </TableRow>
                              {expandedBatchId === batch.id && (
                                <TableRow className="bg-slate-50/30">
                                  <TableCell colSpan={6} className="p-6">
                                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                      <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                                        <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest">Batch Contents</h4>
                                        <Badge variant="outline" className="font-bold text-[10px] border-slate-200">Verified Data</Badge>
                                      </div>
                                      {loadingBatchSubmissions ? (
                                        <div className="py-12 flex flex-col items-center gap-3">
                                          <Loader2 className="h-6 w-6 text-primary animate-spin" />
                                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Loading Vouchers...</span>
                                        </div>
                                      ) : (
                                        <Table>
                                          <TableHeader className="bg-slate-50/30">
                                            <TableRow>
                                              <TableHead className="text-[10px] font-black uppercase px-5">ID</TableHead>
                                              <TableHead className="text-[10px] font-black uppercase px-5">Brand</TableHead>
                                              <TableHead className="text-[10px] font-black uppercase px-5 text-right">Value</TableHead>
                                              <TableHead className="text-[10px] font-black uppercase px-5">Voucher Code</TableHead>
                                              <TableHead className="text-[10px] font-black uppercase px-5">Status</TableHead>
                                            </TableRow>
                                          </TableHeader>
                                          <TableBody>
                                            {batchSubmissionsMap.get(batch.id)?.map((sub) => (
                                              <TableRow key={sub.id} className="hover:bg-slate-50/50 border-b border-slate-50 transition-colors">
                                                <TableCell className="px-5 text-xs font-bold text-slate-900">{sub.id}</TableCell>
                                                <TableCell className="px-5 text-xs font-medium text-slate-600">{sub.brand}</TableCell>
                                                <TableCell className="px-5 text-xs font-black text-slate-900 text-right">₹{sub.gift_card_value.toLocaleString()}</TableCell>
                                                <TableCell className="px-5">
                                                  <CopyToClipboard textToCopy={sub.voucher_code}>
                                                    <span className="text-xs font-mono text-slate-400 truncate max-w-[180px] block">{sub.voucher_code}</span>
                                                  </CopyToClipboard>
                                                </TableCell>
                                                <TableCell className="px-5">
                                                  <Badge className={cn(
                                                    "text-[9px] font-black uppercase px-2.5 py-0 border-none",
                                                    sub.status === 'approved' ? "bg-green-100 text-green-600" : "bg-slate-100 text-slate-500"
                                                  )}>
                                                    {sub.status}
                                                  </Badge>
                                                </TableCell>
                                              </TableRow>
                                            ))}
                                          </TableBody>
                                        </Table>
                                      )}
                                    </div>
                                  </TableCell>
                                </TableRow>
                              )}
                            </React.Fragment>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Mobile Card View for Batches */}
              <div className="md:hidden space-y-4">
                {filteredBatches.length === 0 ? (
                  <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
                    <Package className="h-10 w-10 text-slate-200 mx-auto mb-3" />
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No batches found</p>
                  </div>
                ) : (
                  filteredBatches.map((batch) => (
                    <Card key={batch.id} className="shadow-sm border-slate-200 rounded-2xl overflow-hidden bg-white">
                      <div className="p-4 space-y-4">
                        <div className="flex justify-between items-start">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Batch ID</span>
                              <CopyToClipboard textToCopy={batch.id}>
                                <span className="text-xs font-black text-slate-900">{batch.id}</span>
                              </CopyToClipboard>
                            </div>
                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500">
                              <CalendarIcon className="h-3 w-3" />
                              {format(batch.created_at, 'dd MMM, HH:mm')}
                            </div>
                          </div>
                          <Badge className="rounded-lg font-bold text-[10px] bg-blue-50 text-blue-600 border-none">
                            {batch.submission_count} Items
                          </Badge>
                        </div>

                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Buyer</span>
                            {batch.buyer_name ? (
                              <span className="text-xs font-bold text-slate-800">{batch.buyer_name}</span>
                            ) : (
                              <span className="text-[9px] font-black text-slate-400 uppercase">Direct</span>
                            )}
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Approved Value</span>
                            <span className="text-sm font-black text-green-600">₹{(approvedValuesMap.get(batch.id) || 0).toLocaleString()}</span>
                          </div>
                        </div>

                        <Button
                          variant="outline"
                          className="w-full h-10 rounded-xl font-bold text-xs gap-2"
                          onClick={() => handleToggleExpand(batch.id)}
                        >
                          {expandedBatchId === batch.id ? "Hide Details" : "View Vouchers"}
                          <ChevronDown className={cn("h-4 w-4 transition-transform", expandedBatchId === batch.id && "rotate-180")} />
                        </Button>

                        {expandedBatchId === batch.id && (
                          <div className="pt-2 space-y-3 border-t border-slate-100">
                            {loadingBatchSubmissions ? (
                              <div className="py-6 flex flex-col items-center gap-2">
                                <Loader2 className="h-5 w-5 text-primary animate-spin" />
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Loading...</span>
                              </div>
                            ) : (
                              batchSubmissionsMap.get(batch.id)?.map((sub) => (
                                <div key={sub.id} className="flex items-center justify-between p-2 rounded-lg bg-slate-50/50 border border-slate-100">
                                  <div className="space-y-0.5">
                                    <p className="text-[10px] font-black text-slate-900">{sub.brand}</p>
                                    <p className="text-[9px] font-mono text-slate-400 truncate max-w-[120px]">{sub.voucher_code}</p>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-[10px] font-black text-slate-900">₹{sub.gift_card_value.toLocaleString()}</p>
                                    <Badge className={cn(
                                      "text-[8px] font-black uppercase px-1.5 py-0 border-none h-4",
                                      sub.status === 'approved' ? "bg-green-100 text-green-600" : "bg-slate-100 text-slate-500"
                                    )}>
                                      {sub.status}
                                    </Badge>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>

            {/* --- MANAGE BUYERS CONTENT --- */}
            <TabsContent value="buyers" className="space-y-4 md:space-y-6 outline-none">
              <div className="flex justify-end">
                <Dialog open={isAddBuyerOpen} onOpenChange={setIsAddBuyerOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-primary hover:bg-primary-dark text-white font-black rounded-xl md:rounded-2xl gap-2 h-11 md:h-12 px-5 md:px-6 shadow-lg shadow-primary/20 text-xs md:text-sm">
                      <Plus className="h-4 w-4 md:h-5 md:w-5" /> Add Partner
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px] rounded-2xl md:rounded-[2rem]">
                    <DialogHeader>
                      <DialogTitle className="text-xl md:text-2xl font-black tracking-tight">Add Liquidation Partner</DialogTitle>
                      <DialogDescription className="font-medium text-slate-500 text-sm">Enter buyer details to enable bulk WhatsApp selling.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleAddBuyer} className="space-y-5 md:space-y-6 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="name" className="text-[10px] font-black uppercase tracking-widest text-slate-400">Full Name</Label>
                        <Input id="name" placeholder="e.g. Rahul Sharma" value={newName} onChange={(e) => setNewName(e.target.value)} required className="h-11 md:h-12 rounded-xl" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone" className="text-[10px] font-black uppercase tracking-widest text-slate-400">WhatsApp Number</Label>
                        <Input id="phone" placeholder="e.g. +919876543210" value={newPhone} onChange={(e) => setNewPhone(e.target.value)} required className="h-11 md:h-12 rounded-xl" />
                      </div>
                      <DialogFooter>
                        <Button type="submit" disabled={isSubmittingBuyer} className="w-full h-11 md:h-12 rounded-xl font-black">
                          {isSubmittingBuyer ? <Loader2 className="h-5 w-5 animate-spin" /> : "Save Partner"}
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              {/* Desktop Table View for Buyers */}
              <div className="hidden md:block">
                <Card className="shadow-sm border-slate-200 rounded-3xl overflow-hidden bg-white">
                  <CardContent className="p-0">
                    {loadingBuyers ? (
                      <div className="py-24 flex flex-col items-center gap-3">
                        <Loader2 className="h-10 w-10 text-primary animate-spin" />
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Syncing Partners...</p>
                      </div>
                    ) : buyers.length === 0 ? (
                      <div className="text-center py-24 space-y-6">
                        <div className="mx-auto w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center">
                          <Users className="h-10 w-10 text-slate-200" />
                        </div>
                        <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">No buyers registered yet</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader className="bg-slate-50/50">
                            <TableRow className="hover:bg-transparent border-b border-slate-100">
                              <TableHead className="text-[11px] font-black uppercase tracking-widest text-slate-400 px-6">Partner Name</TableHead>
                              <TableHead className="text-[11px] font-black uppercase tracking-widest text-slate-400 px-6">WhatsApp Contact</TableHead>
                              <TableHead className="text-[11px] font-black uppercase tracking-widest text-slate-400 px-6 text-right">Total Liquidation</TableHead>
                              <TableHead className="text-[11px] font-black uppercase tracking-widest text-slate-400 px-6 text-center">Batches</TableHead>
                              <TableHead className="text-[11px] font-black uppercase tracking-widest text-slate-400 px-6 text-right">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {buyers.map((buyer) => {
                              const stats = buyerStats.get(buyer.whatsapp_number) || { totalApproved: 0, batchCount: 0 };
                              return (
                                <TableRow key={buyer.id} className="group hover:bg-slate-50/50 border-b border-slate-50 transition-colors">
                                  <TableCell className="px-6">
                                    <div className="flex items-center gap-4">
                                      <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center border border-slate-200 shadow-sm">
                                        <User className="h-6 w-6 text-slate-400" />
                                      </div>
                                      <span className="font-black text-slate-900 uppercase tracking-tight">{buyer.name}</span>
                                    </div>
                                  </TableCell>
                                  <TableCell className="px-6">
                                    <div className="flex items-center gap-2.5 text-sm font-bold text-slate-600">
                                      <div className="p-1.5 bg-green-50 rounded-lg">
                                        <MessageSquare className="h-4 w-4 text-green-600" />
                                      </div>
                                      {buyer.whatsapp_number}
                                    </div>
                                  </TableCell>
                                  <TableCell className="px-6 text-right">
                                    <span className="text-sm font-black text-green-600">₹{stats.totalApproved.toLocaleString()}</span>
                                  </TableCell>
                                  <TableCell className="px-6 text-center">
                                    <Badge variant="secondary" className="bg-slate-100 text-slate-500 text-[10px] font-black uppercase">{stats.batchCount} Batches</Badge>
                                  </TableCell>
                                  <TableCell className="px-6 text-right">
                                    <Button 
                                      variant="ghost" 
                                      size="icon" 
                                      onClick={() => deleteBuyer(buyer.id)}
                                      className="h-10 w-10 rounded-xl text-red-400 hover:text-red-600 hover:bg-red-50 transition-all"
                                    >
                                      <Trash2 className="h-5 w-5" />
                                    </Button>
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Mobile Card View for Buyers */}
              <div className="md:hidden space-y-4">
                {loadingBuyers ? (
                  <div className="py-12 flex flex-col items-center gap-2">
                    <Loader2 className="h-6 w-6 text-primary animate-spin" />
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Syncing...</span>
                  </div>
                ) : buyers.length === 0 ? (
                  <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
                    <Users className="h-10 w-10 text-slate-200 mx-auto mb-3" />
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No partners registered</p>
                  </div>
                ) : (
                  buyers.map((buyer) => {
                    const stats = buyerStats.get(buyer.whatsapp_number) || { totalApproved: 0, batchCount: 0 };
                    return (
                      <Card key={buyer.id} className="shadow-sm border-slate-200 rounded-2xl overflow-hidden bg-white">
                        <div className="p-4 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center border border-slate-200">
                              <User className="h-5 w-5 text-slate-400" />
                            </div>
                            <div>
                              <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{buyer.name}</p>
                              <p className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                                <Phone className="h-3 w-3" /> {buyer.whatsapp_number}
                              </p>
                            </div>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => deleteBuyer(buyer.id)}
                            className="h-9 w-9 rounded-lg text-red-400 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="px-4 pb-4 grid grid-cols-2 gap-3">
                          <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-tighter mb-0.5">Total Liquidation</p>
                            <p className="text-xs font-black text-green-600">₹{stats.totalApproved.toLocaleString()}</p>
                          </div>
                          <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-tighter mb-0.5">Batches</p>
                            <p className="text-xs font-black text-slate-900">{stats.batchCount}</p>
                          </div>
                        </div>
                      </Card>
                    );
                  })
                )}
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </AdminAuthGuard>
  );
};

export default SoldVouchers;