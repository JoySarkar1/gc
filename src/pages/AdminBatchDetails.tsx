"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import Seo from '@/components/Seo';
import AdminAuthGuard from '@/components/AdminAuthGuard';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  ArrowLeft, IndianRupee, CheckCircle2, XCircle, User, Phone, Receipt, Wallet, Loader2, Edit, Eye, Hash, Calendar,
  ChevronDown, Copy, Trash2, ShoppingCart, Tag, MoreVertical
} from 'lucide-react';
import { useVoucherSubmissions, SellBatch, VoucherSubmission } from '@/hooks/useVoucherSubmissions';
import { useBuyers, Buyer } from '@/hooks/useBuyers';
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
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import CopyToClipboard from '@/components/CopyToClipboard';
import DashboardUpdateStatusDialog from '@/components/dashboard/DashboardUpdateStatusDialog';
import BuyerSelectionDialog from '@/components/dashboard/BuyerSelectionDialog';
import { calculatePayoutAmount, formatPhoneNumberForWhatsApp, generateSellWhatsAppMessage } from '@/utils/submissionUtils';
import { FaWhatsapp } from 'react-icons/fa';

const AdminBatchDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { fetchBatchById, fetchSubmissions, deleteSubmissions, addSellBatch } = useVoucherSubmissions();
  
  const [batch, setBatch] = useState<SellBatch | null>(null);
  const [vouchers, setVouchers] = useState<VoucherSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Selection & Bulk Action State
  const [selectedVoucherIds, setSelectedVoucherIds] = useState<string[]>([]);
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isBuyerDialogOpen, setIsBuyerDialogOpen] = useState(false);
  const [isCreatingBatch, setIsCreatingBatch] = useState(false);

  const loadData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const batchData = await fetchBatchById(id);
      if (batchData) {
        setBatch(batchData);
        const voucherData = await fetchSubmissions({ batchId: id }, 1, 1000);
        setVouchers(voucherData);
      }
    } catch (err) {
      console.error("Error loading batch details:", err);
    } finally {
      setLoading(false);
    }
  }, [id, fetchBatchById, fetchSubmissions]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSelectAll = (checked: boolean) => {
    setSelectedVoucherIds(checked ? vouchers.map(v => v.id) : []);
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    setSelectedVoucherIds(prev => checked ? [...prev, id] : prev.filter(i => i !== id));
  };

  const handleBulkDelete = () => setIsDeleteDialogOpen(true);
  const confirmDelete = async () => {
    await deleteSubmissions(selectedVoucherIds);
    setSelectedVoucherIds([]);
    setIsDeleteDialogOpen(false);
    loadData();
  };

  const handleBulkSell = async (buyer: Buyer) => {
    if (selectedVoucherIds.length === 0) return;
    setIsBuyerDialogOpen(false);
    setIsCreatingBatch(true);
    try {
      const selectedSubmissions = vouchers.filter(v => selectedVoucherIds.includes(v.id));
      const totalValue = selectedSubmissions.reduce((sum, v) => sum + v.gift_card_value, 0);
      const newSellBatch = await addSellBatch(totalValue, selectedVoucherIds, buyer.name, buyer.whatsapp_number);
      if (newSellBatch) {
        const whatsappMessage = generateSellWhatsAppMessage(selectedSubmissions, newSellBatch.id, totalValue);
        const formattedPhone = formatPhoneNumberForWhatsApp(buyer.whatsapp_number);
        setSelectedVoucherIds([]);
        window.open(`https://wa.me/${formattedPhone}?text=${encodeURIComponent(whatsappMessage)}`, '_blank');
        toast.success(`Batch created and sent to ${buyer.name}!`);
        loadData();
      }
    } catch (err: any) {
      toast.error("Failed to process bulk sell.");
    } finally {
      setIsCreatingBatch(false);
    }
  };

  const handleCopySelectedCodes = async () => {
    const selectedCodes = vouchers
      .filter(v => selectedVoucherIds.includes(v.id))
      .map(v => `${v.voucher_code}${v.pin ? `:${v.pin}` : ''}`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(selectedCodes);
      toast.success('Voucher codes copied!');
    } catch (err) {
      toast.error('Failed to copy codes.');
    }
  };

  const isAllSelected = selectedVoucherIds.length === vouchers.length && vouchers.length > 0;
  const isSomeSelected = selectedVoucherIds.length > 0 && selectedVoucherIds.length < vouchers.length;

  if (loading) return <LoadingSpinner />;
  if (!batch) return <div className="p-20 text-center font-bold text-slate-400">Batch not found.</div>;

  // Fallback logic for user details
  const submittedByName = batch.profiles?.full_name || batch.account_holder_name || 'Anonymous';
  const submittedByPhone = batch.profiles?.phone_number || (vouchers.length > 0 ? vouchers[0].phone_number : 'N/A');

  return (
    <AdminAuthGuard>
      <Seo title={`Batch Details #${id?.slice(0, 8)} | Admin`} description="Review and process bulk voucher batch." noindex={true} />
      
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200 shadow-sm">
          <div className="w-full max-w-[1800px] mx-auto px-4 md:px-8 h-16 md:h-20 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/admin/dashboard/batches" className="p-2 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors">
                <ArrowLeft className="h-6 w-6 text-slate-600" />
              </Link>
              <div>
                <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Batch Details</h1>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">ID: #{batch.id}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Badge className={cn(
                "rounded-xl px-4 py-1.5 text-[11px] font-black uppercase tracking-widest border-none shadow-sm",
                batch.status === 'pending' && "bg-orange-100 text-orange-600",
                batch.status === 'approved' && "bg-green-100 text-green-600",
                batch.status === 'rejected' && "bg-red-100 text-red-600",
                batch.status === 'paid' && "bg-blue-100 text-blue-600",
              )}>
                {batch.status}
              </Badge>
            </div>
          </div>
        </header>

        <main className="flex-grow w-full max-w-[1800px] mx-auto px-4 md:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            <div className="lg:col-span-1 space-y-6">
              <Card className="border-none shadow-sm rounded-3xl bg-white overflow-hidden">
                <CardHeader className="bg-slate-900 text-white p-6">
                  <CardTitle className="text-lg font-black uppercase tracking-tight flex items-center gap-2">
                    <Receipt className="h-5 w-5 text-primary" /> Batch Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Vouchers</p>
                      <p className="text-xl font-black text-slate-900">{batch.total_vouchers}</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10">
                      <p className="text-[9px] font-black text-primary uppercase tracking-widest mb-1">Total Value</p>
                      <p className="text-xl font-black text-primary">₹{batch.total_value.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-slate-50 rounded-xl text-slate-400"><User className="h-4 w-4" /></div>
                      <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Submitted By</p>
                        <p className="text-sm font-bold text-slate-700">{submittedByName}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-slate-50 rounded-xl text-slate-400"><Phone className="h-4 w-4" /></div>
                      <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">WhatsApp</p>
                        <p className="text-sm font-bold text-slate-700">{submittedByPhone}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-sm rounded-3xl bg-white overflow-hidden">
                <CardHeader className="border-b border-slate-50 p-6">
                  <CardTitle className="text-base font-black uppercase tracking-tight flex items-center gap-2">
                    <Wallet className="h-5 w-5 text-primary" /> Payout Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-5">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Method</span>
                      <Badge className="bg-primary text-white border-none text-[9px]">{batch.payment_method}</Badge>
                    </div>
                    
                    {batch.payment_method === 'UPI' ? (
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-black text-slate-800">{batch.upi_id}</span>
                        <CopyToClipboard textToCopy={batch.upi_id || ''} />
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div>
                          <p className="text-[8px] font-black text-slate-400 uppercase">Account Holder</p>
                          <p className="text-xs font-bold text-slate-700">{batch.account_holder_name}</p>
                        </div>
                        <div>
                          <p className="text-[8px] font-black text-slate-400 uppercase">Account Number</p>
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-mono font-black text-slate-900">{batch.account_number}</span>
                            <CopyToClipboard textToCopy={batch.account_number || ''} />
                          </div>
                        </div>
                        <div>
                          <p className="text-[8px] font-black text-slate-400 uppercase">IFSC Code</p>
                          <p className="text-xs font-bold text-slate-700">{batch.ifsc_code}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-2 space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">Vouchers in Batch</h2>
                  <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Manage individual voucher statuses</p>
                </div>
                
                {selectedVoucherIds.length > 0 && (
                  <div className="flex items-center gap-3 animate-in fade-in slide-in-from-right-4">
                    <span className="text-xs font-black text-primary uppercase tracking-widest">{selectedVoucherIds.length} Selected</span>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="default" className="rounded-xl font-bold h-10">
                          Bulk Actions <ChevronDown className="ml-2 h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56 rounded-xl shadow-xl">
                        <DropdownMenuItem onClick={() => setIsUpdateDialogOpen(true)} className="font-bold text-slate-600 py-2.5">
                          <Edit className="mr-2 h-5 w-5" /> Update Status
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={handleCopySelectedCodes} className="font-bold text-slate-600 py-2.5">
                          <Copy className="mr-2 h-5 w-5" /> Copy Codes
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setIsBuyerDialogOpen(true)} className="font-bold text-slate-600 py-2.5">
                          <FaWhatsapp className="mr-2 h-5 w-5 text-green-500" /> Sell (WhatsApp)
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={handleBulkDelete} className="font-bold text-red-600 py-2.5">
                          <Trash2 className="mr-2 h-5 w-5" /> Delete Selected
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                )}
              </div>

              <Card className="border-none shadow-sm rounded-3xl overflow-hidden bg-white">
                <CardContent className="p-0">
                  {/* Desktop Table */}
                  <div className="hidden md:block overflow-x-auto">
                    <Table>
                      <TableHeader className="bg-slate-50/50">
                        <TableRow>
                          <TableHead className="w-[50px] px-6">
                            <Checkbox checked={isAllSelected || isSomeSelected} onCheckedChange={(c) => handleSelectAll(c === true)} />
                          </TableHead>
                          <TableHead className="text-[10px] font-black uppercase px-6">Brand</TableHead>
                          <TableHead className="text-[10px] font-black uppercase px-6 text-right">Value</TableHead>
                          <TableHead className="text-[10px] font-black uppercase px-6">Voucher Code</TableHead>
                          <TableHead className="text-[10px] font-black uppercase px-6">PIN</TableHead>
                          <TableHead className="text-[10px] font-black uppercase px-6">Status</TableHead>
                          <TableHead className="text-[10px] font-black uppercase px-6 text-right">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {vouchers.map((v) => (
                          <TableRow key={v.id} className="hover:bg-slate-50/50 border-b border-slate-50 transition-colors">
                            <TableCell className="px-6">
                              <Checkbox checked={selectedVoucherIds.includes(v.id)} onCheckedChange={(c) => handleSelectRow(v.id, c === true)} />
                            </TableCell>
                            <TableCell className="px-6">
                              <Badge variant="outline" className="text-[10px] font-black border-primary/20 text-primary">{v.brand}</Badge>
                            </TableCell>
                            <TableCell className="px-6 text-right">
                              <span className="text-sm font-black text-slate-900">₹{v.gift_card_value.toLocaleString()}</span>
                            </TableCell>
                            <TableCell className="px-6">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-mono text-slate-400 truncate max-w-[150px] block">{v.voucher_code}</span>
                                <CopyToClipboard textToCopy={v.voucher_code} />
                              </div>
                            </TableCell>
                            <TableCell className="px-6">
                              {v.pin ? (
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-mono font-bold text-slate-700">{v.pin}</span>
                                  <CopyToClipboard textToCopy={v.pin} />
                                </div>
                              ) : (
                                <span className="text-[10px] font-bold text-slate-300 italic">N/A</span>
                              )}
                            </TableCell>
                            <TableCell className="px-6">
                              <Badge className={cn(
                                "text-[9px] font-black uppercase px-2 py-0 border-none",
                                v.status === 'pending' && "bg-orange-100 text-orange-600",
                                v.status === 'approved' && "bg-green-100 text-green-600",
                                v.status === 'rejected' && "bg-red-100 text-red-600",
                              )}>
                                {v.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="px-6 text-right">
                              <Button variant="ghost" size="icon" onClick={() => { setSelectedVoucherIds([v.id]); setIsUpdateDialogOpen(true); }} className="h-8 w-8 rounded-lg">
                                <Edit className="h-4 w-4 text-slate-400" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Mobile Card View */}
                  <div className="md:hidden p-4 space-y-4">
                    {vouchers.map((v) => (
                      <div key={v.id} className="p-4 rounded-2xl border border-slate-100 bg-slate-50/30 space-y-3">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-3">
                            <Checkbox checked={selectedVoucherIds.includes(v.id)} onCheckedChange={(c) => handleSelectRow(v.id, c === true)} />
                            <Badge variant="outline" className="text-[10px] font-black border-primary/20 text-primary">{v.brand}</Badge>
                          </div>
                          <Badge className={cn(
                            "text-[9px] font-black uppercase px-2 py-0 border-none",
                            v.status === 'pending' && "bg-orange-100 text-orange-600",
                            v.status === 'approved' && "bg-green-100 text-green-600",
                            v.status === 'rejected' && "bg-red-100 text-red-600",
                          )}>
                            {v.status}
                          </Badge>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Hash className="h-3 w-3 text-slate-300" />
                              <span className="text-xs font-mono font-bold text-slate-600 truncate max-w-[180px]">{v.voucher_code}</span>
                            </div>
                            <CopyToClipboard textToCopy={v.voucher_code} />
                          </div>
                          {v.pin && (
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Receipt className="h-3 w-3 text-slate-300" />
                                <span className="text-xs font-mono font-bold text-slate-900">{v.pin}</span>
                              </div>
                              <CopyToClipboard textToCopy={v.pin} />
                            </div>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                          <div className="flex items-center gap-1 text-sm font-black text-slate-900">
                            <IndianRupee className="h-3.5 w-3.5" />
                            {v.gift_card_value.toLocaleString()}
                          </div>
                          <Button variant="outline" size="sm" onClick={() => { setSelectedVoucherIds([v.id]); setIsUpdateDialogOpen(true); }} className="h-8 rounded-lg font-bold text-[10px] uppercase tracking-widest gap-1.5">
                            <Edit className="h-3 w-3" /> Update
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>

      <DashboardUpdateStatusDialog 
        isOpen={isUpdateDialogOpen} 
        onOpenChange={setIsUpdateDialogOpen} 
        submissionIds={selectedVoucherIds} 
        onSuccess={() => {
          setSelectedVoucherIds([]);
          loadData();
        }} 
      />

      <BuyerSelectionDialog 
        isOpen={isBuyerDialogOpen} 
        onOpenChange={setIsBuyerDialogOpen} 
        onSelect={handleBulkSell} 
        isProcessing={isCreatingBatch} 
      />

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-black tracking-tight">Confirm Deletion</AlertDialogTitle>
            <AlertDialogDescription className="text-base font-medium text-slate-500">This action is permanent. Are you sure you want to delete {selectedVoucherIds.length} voucher(s)?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-2xl font-bold h-11">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700 rounded-2xl font-bold h-11">Delete Permanently</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminAuthGuard>
  );
};

export default AdminBatchDetails;