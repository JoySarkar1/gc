"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Seo from '@/components/Seo';
import AdminAuthGuard from '@/components/AdminAuthGuard';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  ArrowLeft, RefreshCw, ChevronRight, Search, Layers, User, Calendar, IndianRupee, Trash2
} from 'lucide-react';
import { useVoucherSubmissions, SellBatch } from '@/hooks/useVoucherSubmissions';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const AdminBatches: React.FC = () => {
  const { fetchSellBatches, deleteBatch } = useVoucherSubmissions();
  const [batches, setBatches] = useState<SellBatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [batchToDelete, setBatchToDelete] = useState<string | null>(null);

  const loadBatches = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchSellBatches();
      // Filter to only show user-submitted bulk batches (those starting with SUB-)
      setBatches(data.filter(b => b.id.startsWith('SUB-')));
    } catch (err) {
      console.error("Error loading batches:", err);
    } finally {
      setLoading(false);
    }
  }, [fetchSellBatches]);

  useEffect(() => {
    loadBatches();
    
    // Reset pending count by updating the last seen timestamp
    localStorage.setItem('last_seen_batches_ts', Date.now().toString());
  }, [loadBatches]);

  const handleDelete = async () => {
    if (!batchToDelete) return;
    const success = await deleteBatch(batchToDelete);
    if (success) {
      setBatches(prev => prev.filter(b => b.id !== batchToDelete));
    }
    setBatchToDelete(null);
  };

  const filteredBatches = batches.filter(b => 
    b.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (b.profiles?.full_name || b.account_holder_name || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return <LoadingSpinner />;

  return (
    <AdminAuthGuard>
      <Seo title="Bulk Voucher Batches | Admin" description="Manage user-submitted voucher batches." noindex={true} />
      
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200 shadow-sm">
          <div className="w-full max-w-[1800px] mx-auto px-4 md:px-8 h-16 md:h-20 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/admin/dashboard" className="p-2 bg-primary/10 rounded-xl hover:bg-primary/20 transition-colors">
                <ArrowLeft className="h-6 w-6 text-slate-600" />
              </Link>
              <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <Layers className="h-6 w-6 text-primary" /> Bulk Batches
              </h1>
            </div>
            <Button onClick={loadBatches} variant="outline" size="icon" className="rounded-xl">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </header>

        <main className="flex-grow w-full max-w-[1800px] mx-auto px-4 md:px-8 py-8">
          <div className="space-y-6">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <Input 
                placeholder="Search Batch ID or User..." 
                className="pl-10 h-12 rounded-xl border-slate-200"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block">
              <Card className="border-none shadow-sm rounded-3xl overflow-hidden bg-white">
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader className="bg-slate-50">
                        <TableRow>
                          <TableHead className="text-[11px] font-black uppercase tracking-widest px-6">Batch ID</TableHead>
                          <TableHead className="text-[11px] font-black uppercase tracking-widest px-6">User</TableHead>
                          <TableHead className="text-[11px] font-black uppercase tracking-widest px-6 text-center">Vouchers</TableHead>
                          <TableHead className="text-[11px] font-black uppercase tracking-widest px-6 text-right">Total Value</TableHead>
                          <TableHead className="text-[11px] font-black uppercase tracking-widest px-6">Payment</TableHead>
                          <TableHead className="text-[11px] font-black uppercase tracking-widest px-6">Status</TableHead>
                          <TableHead className="text-[11px] font-black uppercase tracking-widest px-6">Date</TableHead>
                          <TableHead className="text-[11px] font-black uppercase tracking-widest px-6 text-right">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredBatches.map((batch) => (
                          <TableRow key={batch.id} className="hover:bg-slate-50/50 border-b border-slate-50 transition-colors">
                            <TableCell className="px-6">
                              <span className="text-xs font-black text-slate-900">#{batch.id}</span>
                            </TableCell>
                            <TableCell className="px-6">
                              <div className="flex flex-col">
                                <span className="text-sm font-bold text-slate-800">{batch.profiles?.full_name || batch.account_holder_name || 'Anonymous'}</span>
                                <span className="text-[10px] font-medium text-slate-400">{batch.profiles?.phone_number || 'Bulk Submission'}</span>
                              </div>
                            </TableCell>
                            <TableCell className="px-6 text-center">
                              <Badge variant="secondary" className="bg-blue-50 text-blue-600 border-none font-bold">
                                {batch.submission_count} Items
                              </Badge>
                            </TableCell>
                            <TableCell className="px-6 text-right">
                              <span className="text-sm font-black text-slate-900">₹{batch.total_value.toLocaleString()}</span>
                            </TableCell>
                            <TableCell className="px-6">
                              <Badge variant="outline" className="text-[10px] font-black uppercase border-slate-200">
                                {batch.payment_method}
                              </Badge>
                            </TableCell>
                            <TableCell className="px-6">
                              <Badge className={cn(
                                "rounded-full px-3 py-0.5 text-[10px] font-black uppercase tracking-widest border-none",
                                batch.status === 'pending' && "bg-orange-100 text-orange-600",
                                batch.status === 'approved' && "bg-green-100 text-green-600",
                                batch.status === 'rejected' && "bg-red-100 text-red-600",
                                batch.status === 'paid' && "bg-blue-100 text-blue-600",
                              )}>
                                {batch.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="px-6">
                              <span className="text-[10px] font-bold text-slate-400">{format(batch.created_at, 'dd MMM, yy')}</span>
                            </TableCell>
                            <TableCell className="px-6 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <Button asChild variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-lg hover:bg-primary/5 hover:text-primary">
                                  <Link to={`/admin/dashboard/batches/${batch.id}`}>
                                    <ChevronRight className="h-4 w-4" />
                                  </Link>
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="h-8 w-8 p-0 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50"
                                  onClick={() => setBatchToDelete(batch.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4">
              {filteredBatches.map((batch) => (
                <Card key={batch.id} className="shadow-sm border-slate-200 rounded-2xl overflow-hidden bg-white">
                  <div className="p-4 space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Batch ID: #{batch.id}</p>
                        <div className="flex items-center gap-2">
                          <User className="h-3 w-3 text-primary" />
                          <span className="text-sm font-black text-slate-900">{batch.profiles?.full_name || batch.account_holder_name || 'Anonymous'}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={cn(
                          "rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-widest border-none",
                          batch.status === 'pending' && "bg-orange-100 text-orange-600",
                          batch.status === 'approved' && "bg-green-100 text-green-600",
                          batch.status === 'rejected' && "bg-red-100 text-red-600",
                          batch.status === 'paid' && "bg-blue-100 text-blue-600",
                        )}>
                          {batch.status}
                        </Badge>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-red-400"
                          onClick={() => setBatchToDelete(batch.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-tighter mb-0.5">Total Value</p>
                        <p className="text-sm font-black text-slate-900">₹{batch.total_value.toLocaleString()}</p>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-tighter mb-0.5">Vouchers</p>
                        <p className="text-sm font-black text-slate-900">{batch.submission_count} Items</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-50">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400">
                        <Calendar className="h-3 w-3" />
                        {format(batch.created_at, 'dd MMM, yyyy')}
                      </div>
                      <Link to={`/admin/dashboard/batches/${batch.id}`} className="flex items-center gap-1 text-primary font-black text-[10px] uppercase tracking-widest">
                        View Details <ChevronRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </main>
      </div>

      <AlertDialog open={!!batchToDelete} onOpenChange={(open) => !open && setBatchToDelete(null)}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-black tracking-tight">Delete Batch?</AlertDialogTitle>
            <AlertDialogDescription className="text-base font-medium text-slate-500">
              This will permanently delete the batch record. Associated vouchers will remain but will no longer be linked to this batch.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-2xl font-bold h-11">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700 rounded-2xl font-bold h-11">Delete Permanently</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminAuthGuard>
  );
};

export default AdminBatches;