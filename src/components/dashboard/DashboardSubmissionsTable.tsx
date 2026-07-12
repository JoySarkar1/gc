import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Filter, Eye, Trash2, Edit, ChevronDown, Copy, Download, ShoppingCart, User, Tag, Clock, CreditCard } from 'lucide-react';
import { toast } from 'sonner';
import { useVoucherSubmissions, VoucherSubmission, VoucherSubmissionFilters as FiltersType } from '@/hooks/useVoucherSubmissions';
import DashboardSubmissionFilters from './DashboardSubmissionFilters';
import DashboardSubmissionDetails from './DashboardSubmissionDetails';
import DashboardUpdateStatusDialog from './DashboardUpdateStatusDialog';
import BuyerSelectionDialog from './BuyerSelectionDialog';
import { Buyer } from '@/hooks/useBuyers';
import useDebounce from '@/hooks/useDebounce';
import PaginationControls from '@/components/PaginationControls';
import { format } from 'date-fns';
import * as XLSX from 'xlsx';
import { cn } from '@/lib/utils';
import CopyToClipboard from '@/components/CopyToClipboard';
import { FaWhatsapp } from 'react-icons/fa';
import { calculatePayoutAmount, generateWhatsAppMessage, formatPhoneNumberForWhatsApp, generateSellWhatsAppMessage } from '@/utils/submissionUtils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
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

const DashboardSubmissionsTable: React.FC = () => {
  const {
    submissions,
    loading,
    totalCount,
    currentPage,
    itemsPerPage,
    fetchSubmissions,
    setCurrentPage,
    setItemsPerPage,
    deleteSubmissions,
    addSellBatch,
  } = useVoucherSubmissions();

  const [statusFilter, setStatusFilter] = useState<VoucherSubmission['status'] | 'All'>('All');
  const [brandFilter, setBrandFilter] = useState<string | 'All'>('All');
  const [minAmountFilter, setMinAmountFilter] = useState<string>('');
  const [maxAmountFilter, setMaxAmountFilter] = useState<string>('');
  const [startDateFilter, setStartDateFilter] = useState<Date | undefined>(undefined);
  const [endDateFilter, setEndDateFilter] = useState<Date | undefined>(undefined);
  const [idSearchQuery, setIdSearchQuery] = useState<string>('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<VoucherSubmission['payment_status'] | 'All'>('All');

  const debouncedIdSearchQuery = useDebounce(idSearchQuery, 500);

  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [isViewSheetOpen, setIsViewSheetOpen] = useState(false);
  const [selectedSubmissionForView, setSelectedSubmissionForView] = useState<VoucherSubmission | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const [selectedSubmissionIds, setSelectedSubmissionIds] = useState<string[]>([]);
  const [isUpdateStatusDialogOpen, setIsUpdateStatusDialogOpen] = useState(false);
  const [preselectedStatusForDialog, setPreselectedStatusForDialog] = useState<VoucherSubmission['status'] | undefined>(undefined);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isBuyerDialogOpen, setIsBuyerDialogOpen] = useState(false);
  const [isCreatingBatch, setIsCreatingBatch] = useState(false);

  useEffect(() => {
    const filtersToApply: FiltersType = {
      status: statusFilter,
      brand: brandFilter,
      minAmount: minAmountFilter ? parseFloat(minAmountFilter) : undefined,
      maxAmount: maxAmountFilter ? parseFloat(maxAmountFilter) : undefined,
      startDate: startDateFilter,
      endDate: endDateFilter,
      idSearchQuery: debouncedIdSearchQuery,
      paymentStatus: paymentStatusFilter,
    };
    fetchSubmissions(filtersToApply, currentPage, itemsPerPage);
  }, [
    statusFilter, brandFilter, minAmountFilter, maxAmountFilter,
    startDateFilter, endDateFilter, debouncedIdSearchQuery,
    paymentStatusFilter, currentPage, itemsPerPage, fetchSubmissions,
  ]);

  const handleApplyFilters = useCallback(() => {
    setCurrentPage(1);
    setIsFilterSheetOpen(false);
  }, [setCurrentPage]);

  const handleClearFilters = useCallback(() => {
    setStatusFilter('All');
    setBrandFilter('All');
    setMinAmountFilter('');
    setMaxAmountFilter('');
    setStartDateFilter(undefined);
    setEndDateFilter(undefined);
    setIdSearchQuery('');
    setPaymentStatusFilter('All');
    setCurrentPage(1);
    setIsFilterSheetOpen(false);
  }, [setCurrentPage]);

  const handleViewDetails = useCallback((submission: VoucherSubmission) => {
    setSelectedSubmissionForView(submission);
    setIsViewSheetOpen(true);
  }, []);

  const handleShareOnWhatsApp = useCallback((submission: VoucherSubmission) => {
    const payout = calculatePayoutAmount(submission);
    const message = generateWhatsAppMessage(submission, payout);
    const formattedPhoneNumber = formatPhoneNumberForWhatsApp(submission.phone_number);
    const whatsappLink = `https://wa.me/${formattedPhoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappLink, '_blank');
    toast.success('WhatsApp chat opened!');
  }, []);

  const handleExportExcel = useCallback(async () => {
    setIsExporting(true);
    try {
      const dataForExport = submissions.map(sub => ({
        ID: sub.id,
        Name: sub.full_name,
        Phone: sub.phone_number,
        Brand: sub.brand,
        Value: sub.gift_card_value,
        Status: sub.status,
        Date: format(new Date(sub.created_at), 'dd/MM/yyyy HH:mm')
      }));
      const ws = XLSX.utils.json_to_sheet(dataForExport);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Submissions");
      XLSX.writeFile(wb, `submissions_${format(new Date(), 'yyyyMMdd')}.xlsx`);
      toast.success('Export successful!');
    } catch (err: any) {
      toast.error('Export failed');
    } finally {
      setIsExporting(false);
    }
  }, [submissions]);

  const handleSelectAll = (checked: boolean) => {
    setSelectedSubmissionIds(checked ? submissions.map(s => s.id) : []);
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    setSelectedSubmissionIds(prev => checked ? [...prev, id] : prev.filter(i => i !== id));
  };

  const handleCopySelectedCodes = async () => {
    const selectedCodes = submissions
      .filter(s => selectedSubmissionIds.includes(s.id))
      .map(s => `${s.voucher_code}${s.pin ? `:${s.pin}` : ''}`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(selectedCodes);
      toast.success('Voucher codes copied!');
    } catch (err) {
      toast.error('Failed to copy codes.');
    }
  };

  const isAllSelected = selectedSubmissionIds.length === submissions.length && submissions.length > 0;
  const isSomeSelected = selectedSubmissionIds.length > 0 && selectedSubmissionIds.length < submissions.length;

  const handleBulkDelete = () => setIsDeleteDialogOpen(true);
  const confirmDelete = async () => {
    await deleteSubmissions(selectedSubmissionIds);
    setSelectedSubmissionIds([]);
    setIsDeleteDialogOpen(false);
  };

  const handleEditStatus = (submissionId: string, preselectedStatus?: VoucherSubmission['status']) => {
    setSelectedSubmissionIds([submissionId]);
    setPreselectedStatusForDialog(preselectedStatus);
    setIsUpdateStatusDialogOpen(true);
  };

  const handleBulkSell = async (buyer: Buyer) => {
    if (selectedSubmissionIds.length === 0) return;
    
    // Open a blank window immediately to bypass pop-up blockers
    const newWindow = window.open('', '_blank');
    if (newWindow) {
      newWindow.document.write('<p style="font-family: sans-serif; text-align: center; padding-top: 50px;">Preparing your WhatsApp message...</p>');
    }

    setIsBuyerDialogOpen(false);
    setIsCreatingBatch(true);
    try {
      const selectedSubmissions = submissions.filter(sub => selectedSubmissionIds.includes(sub.id));
      const totalValue = selectedSubmissions.reduce((sum, sub) => sum + sub.gift_card_value, 0);
      const newSellBatch = await addSellBatch(totalValue, selectedSubmissionIds, buyer.name, buyer.whatsapp_number);
      
      if (newSellBatch && newWindow) {
        const whatsappMessage = generateSellWhatsAppMessage(selectedSubmissions, newSellBatch.id, totalValue);
        const formattedPhone = formatPhoneNumberForWhatsApp(buyer.whatsapp_number);
        setSelectedSubmissionIds([]);
        newWindow.location.href = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(whatsappMessage)}`;
        toast.success(`Batch created and sent to ${buyer.name}!`);
      } else if (newWindow) {
        newWindow.close();
        toast.error("Failed to create batch.");
      }
    } catch (err: any) {
      if (newWindow) newWindow.close();
      toast.error("Failed to process bulk sell.");
    } finally {
      setIsCreatingBatch(false);
    }
  };

  return (
    <div className="flex flex-col">
      <div className="p-6 md:p-8 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Voucher Submissions</h2>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Manage and verify gift card entries</p>
        </div>
        
        <div className="flex items-center gap-3">
          {selectedSubmissionIds.length > 0 && (
            <div className="flex items-center gap-3 mr-2 pr-4 border-r border-slate-200">
              <span className="text-xs font-black text-primary uppercase tracking-widest">{selectedSubmissionIds.length} Selected</span>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="default" className="rounded-xl font-bold h-10">
                    Bulk Actions <ChevronDown className="ml-2 h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 rounded-xl shadow-xl">
                  <DropdownMenuItem onClick={() => setIsUpdateStatusDialogOpen(true)} className="font-bold text-slate-600 py-2.5">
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
          
          <Button variant="outline" size="default" onClick={() => setIsFilterSheetOpen(true)} className="rounded-xl font-bold h-10 gap-2">
            <Filter className="h-5 w-5" /> Filter
          </Button>
          <Button variant="outline" size="default" onClick={handleExportExcel} disabled={isExporting} className="rounded-xl font-bold h-10 gap-2">
            <Download className="h-5 w-5" /> Export
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table className="w-full table-auto">
          <TableHeader className="bg-slate-50/50">
            <TableRow className="hover:bg-transparent border-b border-slate-100">
              <TableHead className="w-[50px] px-4">
                <Checkbox checked={isAllSelected || isSomeSelected} onCheckedChange={(c) => handleSelectAll(c === true)} />
              </TableHead>
              <TableHead className="text-[11px] font-black uppercase tracking-widest text-slate-400 px-3">Date & Time</TableHead>
              <TableHead className="text-[11px] font-black uppercase tracking-widest text-slate-400 px-3">ID</TableHead>
              <TableHead className="text-[11px] font-black uppercase tracking-widest text-slate-400 px-3">Name</TableHead>
              <TableHead className="text-[11px] font-black uppercase tracking-widest text-slate-400 px-3">Brand</TableHead>
              <TableHead className="text-[11px] font-black uppercase tracking-widest text-slate-400 px-3 text-right">Amount</TableHead>
              <TableHead className="text-[11px] font-black uppercase tracking-widest text-slate-400 px-3">Voucher Code</TableHead>
              <TableHead className="text-[11px] font-black uppercase tracking-widest text-slate-400 px-3">PIN</TableHead>
              <TableHead className="text-[11px] font-black uppercase tracking-widest text-slate-400 px-3">Status</TableHead>
              <TableHead className="text-[11px] font-black uppercase tracking-widest text-slate-400 px-3 bg-slate-100/50">Liquidation</TableHead>
              <TableHead className="text-[11px] font-black uppercase tracking-widest text-slate-400 px-3">Payment Info</TableHead>
              <TableHead className="text-[11px] font-black uppercase tracking-widest text-slate-400 px-3 text-right">Payout</TableHead>
              <TableHead className="text-[11px] font-black uppercase tracking-widest text-slate-400 px-3 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {submissions.map((sub) => {
              const paymentDetails = sub.payment_method === 'UPI' 
                ? sub.upi_id 
                : `${sub.bank_account_number} (${sub.ifsc_code})`;

              return (
                <TableRow key={sub.id} className="group hover:bg-slate-50/50 border-b border-slate-50 transition-colors">
                  <TableCell className="px-4">
                    <Checkbox checked={selectedSubmissionIds.includes(sub.id)} onCheckedChange={(c) => handleSelectRow(sub.id, c === true)} />
                  </TableCell>
                  <TableCell className="px-3">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-black text-slate-900">{format(new Date(sub.created_at), 'dd/MM/yy')}</span>
                      <span className="text-[9px] font-bold text-slate-400">{format(new Date(sub.created_at), 'HH:mm')}</span>
                    </div>
                  </TableCell>
                  <TableCell className="px-3">
                    <span className="text-xs font-black text-slate-900">{sub.id}</span>
                  </TableCell>
                  <TableCell className="px-3">
                    <span className="text-sm font-bold text-slate-800 truncate max-w-[100px] block">{sub.full_name}</span>
                  </TableCell>
                  <TableCell className="px-3">
                    <Badge variant="outline" className="rounded-lg font-bold text-[11px] uppercase tracking-wider border-slate-200 px-2 py-0.5">
                      {sub.brand}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-3 text-right">
                    <span className="text-sm font-black text-slate-900">₹{sub.gift_card_value.toLocaleString()}</span>
                  </TableCell>
                  <TableCell className="px-3">
                    <CopyToClipboard textToCopy={sub.voucher_code}>
                      <span className="text-xs font-mono text-slate-600 break-all cursor-pointer hover:text-primary">{sub.voucher_code}</span>
                    </CopyToClipboard>
                  </TableCell>
                  <TableCell className="px-3">
                    {sub.pin ? (
                      <CopyToClipboard textToCopy={sub.pin}>
                        <span className="text-xs font-mono text-slate-900 font-bold cursor-pointer">{sub.pin}</span>
                      </CopyToClipboard>
                    ) : (
                      <span className="text-[9px] text-slate-300 italic">N/A</span>
                    )}
                  </TableCell>
                  <TableCell className="px-3">
                    <Badge className={cn(
                      "rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest border-none",
                      sub.status === 'pending' && "bg-orange-100 text-orange-600",
                      sub.status === 'approved' && "bg-green-100 text-green-600",
                      sub.status === 'rejected' && "bg-red-100 text-red-600",
                    )}>
                      {sub.status}
                    </Badge>
                  </TableCell>

                  <TableCell className="px-3 bg-slate-50/30">
                    {sub.sell_batch_id ? (
                      <div className="inline-flex flex-col gap-0 py-0.5 px-1.5 rounded-md bg-blue-50 border border-blue-100 min-w-[90px]">
                        <div className="flex items-center gap-1">
                          <ShoppingCart className="h-2 w-2 text-blue-600" />
                          <span className="text-[8px] font-black text-blue-700 uppercase tracking-tighter">SOLD</span>
                        </div>
                        <div className="flex items-center gap-1 text-[9px] font-bold text-blue-800">
                          <User className="h-1.5 w-1.5 text-blue-500" />
                          <span className="truncate max-w-[70px]">{sub.sell_batches?.buyer_name || 'Unknown'}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 text-slate-400 border border-slate-200">
                        <Tag className="h-2.5 w-2.5" />
                        <span className="text-[9px] font-black uppercase tracking-widest">UNSOLD</span>
                      </div>
                    )}
                  </TableCell>

                  <TableCell className="px-3">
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
                        <span className="text-[11px] font-bold text-slate-900 truncate max-w-[110px]">{paymentDetails}</span>
                        <CopyToClipboard textToCopy={paymentDetails}>
                          <button className="p-1 hover:bg-slate-100 rounded-md transition-colors text-slate-400 hover:text-primary">
                            <Copy className="h-3 w-3" />
                          </button>
                        </CopyToClipboard>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-3 text-right">
                    <span className="text-sm font-black text-primary">₹{calculatePayoutAmount(sub).toLocaleString()}</span>
                  </TableCell>
                  <TableCell className="px-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleViewDetails(sub)} className="h-8 w-8 rounded-lg">
                        <Eye className="h-4 w-4 text-slate-400" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleEditStatus(sub.id)} className="h-8 w-8 rounded-lg">
                        <Edit className="h-4 w-4 text-slate-400" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleShareOnWhatsApp(sub)} className="h-8 w-8 rounded-lg">
                        <FaWhatsapp className="h-4 w-4 text-slate-400" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <div className="p-6 bg-slate-50/30 border-t border-slate-100">
        <PaginationControls
          totalCount={totalCount}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
        />
      </div>

      <DashboardSubmissionDetails isSheetOpen={isViewSheetOpen} setIsSheetOpen={setIsViewSheetOpen} submission={selectedSubmissionForView} />
      <DashboardUpdateStatusDialog isOpen={isUpdateStatusDialogOpen} onOpenChange={setIsUpdateStatusDialogOpen} submissionIds={selectedSubmissionIds} onSuccess={() => setSelectedSubmissionIds([])} preselectedStatus={preselectedStatusForDialog} />
      <BuyerSelectionDialog isOpen={isBuyerDialogOpen} onOpenChange={setIsBuyerDialogOpen} onSelect={handleBulkSell} isProcessing={isCreatingBatch} />
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-black tracking-tight">Confirm Deletion</AlertDialogTitle>
            <AlertDialogDescription className="text-base font-medium text-slate-500">This action is permanent. Are you sure you want to delete {selectedSubmissionIds.length} submission(s)?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-2xl font-bold h-11">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700 rounded-2xl font-bold h-11">Delete Permanently</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <DashboardSubmissionFilters isSheetOpen={isFilterSheetOpen} setIsSheetOpen={setIsFilterSheetOpen} statusFilter={statusFilter} setStatusFilter={setStatusFilter} brandFilter={brandFilter} setBrandFilter={setBrandFilter} minAmountFilter={minAmountFilter} setMinAmountFilter={setMinAmountFilter} maxAmountFilter={maxAmountFilter} setMaxAmountFilter={setMaxAmountFilter} startDateFilter={startDateFilter} setStartDateFilter={setStartDateFilter} endDateFilter={endDateFilter} setEndDateFilter={setEndDateFilter} idSearchQuery={idSearchQuery} setIdSearchQuery={setIdSearchQuery} paymentStatusFilter={paymentStatusFilter} setPaymentStatusFilter={setPaymentStatusFilter} onApplyFilters={handleApplyFilters} onClearFilters={handleClearFilters} />
    </div>
  );
};

export default DashboardSubmissionsTable;