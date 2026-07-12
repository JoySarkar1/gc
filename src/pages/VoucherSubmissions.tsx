"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Seo from '@/components/Seo';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  ArrowLeft, Search, RefreshCw, Eye, MoreHorizontal,
  Check, X, Tag, User, ShoppingCart, Clock, CreditCard, Copy
} from 'lucide-react';
import { useVoucherSubmissions } from '@/hooks/useVoucherSubmissions';
import LoadingSpinner from '@/components/LoadingSpinner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import AdminAuthGuard from '@/components/AdminAuthGuard';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import CopyToClipboard from '@/components/CopyToClipboard';

const VoucherSubmissions: React.FC = () => {
  const { updateStatus } = useVoucherSubmissions();
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const loadSubmissions = useCallback(async () => {
    setLoading(true);
    try {
      // Fixed: Explicitly specify the relationship using !sell_batch_id to avoid ambiguity
      const { data, error } = await supabase
        .from('voucher_submissions')
        .select('*, sell_batches!sell_batch_id (buyer_name)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSubmissions(data || []);
    } catch (err: any) {
      toast.error("Failed to load submissions");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSubmissions();
  }, [loadSubmissions]);

  const handleStatusUpdate = async (id: string, status: 'approved' | 'rejected') => {
    const success = await updateStatus(id, status);
    if (success) loadSubmissions();
  };

  const filteredSubmissions = submissions.filter(sub => {
    const matchesSearch = 
      sub.voucher_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sub.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sub.brand.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || sub.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) return <LoadingSpinner />;

  return (
    <AdminAuthGuard>
      <Seo title="Voucher Submissions | Admin" description="Manage submissions" noindex={true} />
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200 shadow-sm">
          <div className="w-full max-w-[1800px] mx-auto px-4 md:px-8 h-16 md:h-20 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/admin/dashboard" className="p-2 bg-primary/10 rounded-xl hover:bg-primary/20 transition-colors">
                <ArrowLeft className="h-6 w-6 text-primary" />
              </Link>
              <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Voucher Submissions</h1>
            </div>
            <Button onClick={loadSubmissions} variant="outline" size="icon" className="rounded-xl">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </header>

        <main className="flex-grow w-full max-w-[1800px] mx-auto px-4 md:px-8 py-8">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input 
                  placeholder="Search code, name or brand..." 
                  className="pl-10 h-12 rounded-xl border-slate-200"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <select 
                className="h-12 rounded-xl border-slate-200 bg-white px-4 font-bold text-sm outline-none focus:ring-2 ring-primary/20"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <Card className="border-none shadow-sm rounded-3xl overflow-hidden">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-slate-50">
                      <TableRow>
                        <TableHead className="text-[11px] font-black uppercase tracking-widest px-6">Date & Time</TableHead>
                        <TableHead className="text-[11px] font-black uppercase tracking-widest px-6">User</TableHead>
                        <TableHead className="text-[11px] font-black uppercase tracking-widest px-6">Voucher Details</TableHead>
                        <TableHead className="text-[11px] font-black uppercase tracking-widest px-6">PIN</TableHead>
                        <TableHead className="text-[11px] font-black uppercase tracking-widest px-6">Status</TableHead>
                        <TableHead className="text-[11px] font-black uppercase tracking-widest px-6 bg-slate-100/50">Liquidation</TableHead>
                        <TableHead className="text-[11px] font-black uppercase tracking-widest px-6">Payment Info</TableHead>
                        <TableHead className="text-[11px] font-black uppercase tracking-widest px-6 text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredSubmissions.map((sub) => {
                        const paymentDetails = sub.payment_method === 'UPI' 
                          ? sub.upi_id 
                          : `${sub.bank_account_number} (${sub.ifsc_code})`;
                        
                        return (
                          <TableRow key={sub.id} className="hover:bg-slate-50/50 border-b border-slate-50 transition-colors">
                            <TableCell className="px-6">
                              <div className="flex flex-col">
                                <span className="text-xs font-black text-slate-900">{format(new Date(sub.created_at), 'dd MMM, yyyy')}</span>
                                <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                                  <Clock className="h-3 w-3" />
                                  {format(new Date(sub.created_at), 'HH:mm:ss')}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="px-6">
                              <div className="flex flex-col">
                                <span className="text-sm font-black text-slate-900">{sub.full_name}</span>
                                <span className="text-[10px] font-bold text-slate-400">{sub.phone_number}</span>
                              </div>
                            </TableCell>
                            <TableCell className="px-6">
                              <div className="flex flex-col">
                                <div className="flex items-center gap-2">
                                  <Badge variant="outline" className="text-[10px] font-black border-primary/20 text-primary">{sub.brand}</Badge>
                                  <span className="text-sm font-black text-slate-900">₹{sub.gift_card_value}</span>
                                </div>
                                <CopyToClipboard textToCopy={sub.voucher_code}>
                                  <span className="text-[11px] font-mono text-slate-400 mt-1 cursor-pointer hover:text-primary transition-colors">{sub.voucher_code}</span>
                                </CopyToClipboard>
                              </div>
                            </TableCell>
                            <TableCell className="px-6">
                              {sub.pin ? (
                                <CopyToClipboard textToCopy={sub.pin}>
                                  <Badge variant="secondary" className="font-mono text-[11px] cursor-pointer">{sub.pin}</Badge>
                                </CopyToClipboard>
                              ) : (
                                <span className="text-[10px] font-bold text-slate-300 italic">No PIN</span>
                              )}
                            </TableCell>
                            <TableCell className="px-6">
                              <Badge className={cn(
                                "rounded-full px-3 py-0.5 text-[10px] font-black uppercase tracking-widest border-none",
                                sub.status === 'pending' ? 'bg-orange-100 text-orange-600' : 
                                sub.status === 'approved' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                              )}>
                                {sub.status}
                              </Badge>
                            </TableCell>
                            
                            <TableCell className="px-6 bg-slate-50/30">
                              {sub.sell_batch_id ? (
                                <div className="inline-flex flex-col gap-0 py-1 px-2 rounded-lg bg-blue-50 border border-blue-100 min-w-[110px]">
                                  <div className="flex items-center gap-1">
                                    <ShoppingCart className="h-2.5 w-2.5 text-blue-600" />
                                    <span className="text-[9px] font-black text-blue-700 uppercase tracking-tighter">SOLD</span>
                                  </div>
                                  <div className="flex items-center gap-1 text-[10px] font-bold text-blue-800">
                                    <User className="h-2.5 w-2.5 text-blue-500" />
                                    <span className="truncate max-w-[90px]">{sub.sell_batches?.buyer_name || 'Unknown Buyer'}</span>
                                  </div>
                                </div>
                              ) : (
                                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-400 border border-slate-200">
                                  <Tag className="h-3 w-3" />
                                  <span className="text-[10px] font-black uppercase tracking-widest">UNSOLD</span>
                                </div>
                              )}
                            </TableCell>

                            <TableCell className="px-6">
                              <div className="flex flex-col gap-1">
                                <div className="flex items-center gap-1.5">
                                  <CreditCard className="h-3 w-3 text-slate-400" />
                                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{sub.payment_method}</span>
                                  <Badge className={cn(
                                    "text-[8px] font-black uppercase px-1.5 py-0 border-none h-4",
                                    sub.payment_status === 'payment_done' ? "bg-green-100 text-green-600" : "bg-orange-100 text-orange-600"
                                  )}>
                                    {sub.payment_status === 'payment_done' ? 'PAID' : 'UNPAID'}
                                  </Badge>
                                </div>
                                <div className="flex items-center gap-2 group/copy">
                                  <span className="text-[11px] font-bold text-slate-900 truncate max-w-[140px]">{paymentDetails}</span>
                                  <CopyToClipboard textToCopy={paymentDetails}>
                                    <button className="p-1 hover:bg-slate-100 rounded-md transition-colors text-slate-400 hover:text-primary">
                                      <Copy className="h-3 w-3" />
                                    </button>
                                  </CopyToClipboard>
                                </div>
                              </div>
                            </TableCell>

                            <TableCell className="px-6 text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="rounded-lg"><MoreHorizontal className="h-4 w-4" /></Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="rounded-xl w-48">
                                  <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Manage Status</DropdownMenuLabel>
                                  <DropdownMenuItem onClick={() => handleStatusUpdate(sub.id, 'approved')} className="font-bold text-green-600 gap-2">
                                    <Check className="h-4 w-4" /> Approve
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleStatusUpdate(sub.id, 'rejected')} className="font-bold text-red-600 gap-2">
                                    <X className="h-4 w-4" /> Reject
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem className="font-bold gap-2">
                                    <Eye className="h-4 w-4" /> View Details
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </AdminAuthGuard>
  );
};

export default VoucherSubmissions;