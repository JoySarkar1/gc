"use client";

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import { CalendarIcon, Download, FileSpreadsheet, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useVoucherSubmissions } from '@/hooks/useVoucherSubmissions';
import { calculatePayoutAmount } from '@/utils/submissionUtils';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';

interface ExportDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

type ReportType = 'audit' | 'submissions' | 'payouts';
type Timeframe = 'today' | 'last7' | 'last30' | 'custom' | 'all';

const ExportDialog: React.FC<ExportDialogProps> = ({ isOpen, onOpenChange }) => {
  const [reportType, setReportType] = useState<ReportType>('submissions');
  const [timeframe, setTimeframe] = useState<Timeframe>('last7');
  const [customDate, setCustomDate] = useState<Date | undefined>(new Date());
  const [limit, setLimit] = useState<string>('');
  const [isExporting, setIsExporting] = useState(false);

  const { fetchAllFilteredSubmissions } = useVoucherSubmissions();

  const handleExport = async () => {
    setIsExporting(true);
    try {
      let startDate: Date | undefined;
      let endDate: Date | undefined;

      const now = new Date();
      if (timeframe === 'today') {
        startDate = startOfDay(now);
        endDate = endOfDay(now);
      } else if (timeframe === 'last7') {
        startDate = startOfDay(subDays(now, 7));
      } else if (timeframe === 'last30') {
        startDate = startOfDay(subDays(now, 30));
      } else if (timeframe === 'custom' && customDate) {
        startDate = startOfDay(customDate);
        endDate = endOfDay(customDate);
      }

      const data = await fetchAllFilteredSubmissions({
        startDate,
        endDate,
      });

      if (!data || data.length === 0) {
        toast.error("No data found for the selected filters.");
        return;
      }

      // Apply limit if specified
      let processedData = data;
      if (limit && !isNaN(parseInt(limit))) {
        processedData = data.slice(0, parseInt(limit));
      }

      let exportRows: any[] = [];
      let fileName = `GC_Bazar_${reportType}_${format(new Date(), 'yyyyMMdd')}`;

      if (reportType === 'submissions') {
        exportRows = processedData.map(sub => ({
          'Submission ID': sub.id,
          'Date': format(sub.created_at, 'dd/MM/yyyy HH:mm'),
          'Name': sub.full_name,
          'Phone': sub.phone_number,
          'Brand': sub.brand,
          'Value': sub.gift_card_value,
          'Status': sub.status,
          'Payment Method': sub.payment_method,
          'Payment Status': sub.payment_status,
        }));
      } else if (reportType === 'payouts') {
        exportRows = processedData
          .filter(sub => sub.status === 'approved')
          .map(sub => ({
            'Submission ID': sub.id,
            'Approved Date': sub.updated_at ? format(sub.updated_at, 'dd/MM/yyyy HH:mm') : 'N/A',
            'Name': sub.full_name,
            'Brand': sub.brand,
            'Voucher Value': sub.gift_card_value,
            'Payout Amount': calculatePayoutAmount(sub),
            'Payment Method': sub.payment_method,
            'Payment Details': sub.upi_id || sub.bank_account_number || 'N/A',
            'Transaction ID': sub.transaction_id || 'N/A',
          }));
      } else if (reportType === 'audit') {
        // Group by user for audit
        const userMap = new Map<string, any>();
        processedData.forEach(sub => {
          const key = sub.phone_number;
          if (!userMap.has(key)) {
            userMap.set(key, {
              'Name': sub.full_name,
              'Phone': sub.phone_number,
              'Total Submissions': 0,
              'Approved Value': 0,
              'Total Payout': 0,
            });
          }
          const user = userMap.get(key);
          user['Total Submissions']++;
          if (sub.status === 'approved') {
            user['Approved Value'] += sub.gift_card_value;
            user['Total Payout'] += calculatePayoutAmount(sub);
          }
        });
        exportRows = Array.from(userMap.values());
      }

      const ws = XLSX.utils.json_to_sheet(exportRows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Report");
      XLSX.writeFile(wb, `${fileName}.xlsx`);
      
      toast.success("Export successful!", { description: `${exportRows.length} rows exported.` });
      onOpenChange(false);
    } catch (err: any) {
      console.error("Export error:", err);
      toast.error("Export failed", { description: err.message });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px] rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black tracking-tight flex items-center gap-2">
            <FileSpreadsheet className="h-6 w-6 text-primary" /> Export Data
          </DialogTitle>
          <DialogDescription className="font-medium text-slate-500">
            Configure your report settings and download as Excel.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          {/* Report Type */}
          <div className="grid gap-2">
            <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Report Type</Label>
            <Select value={reportType} onValueChange={(v: ReportType) => setReportType(v)}>
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="submissions">Full Submissions Data</SelectItem>
                <SelectItem value="payouts">Payout Summary (Approved Only)</SelectItem>
                <SelectItem value="audit">User Audit Report (Aggregated)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Timeframe */}
          <div className="grid gap-2">
            <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Timeframe</Label>
            <Select value={timeframe} onValueChange={(v: Timeframe) => setTimeframe(v)}>
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="last7">Last 7 Days</SelectItem>
                <SelectItem value="last30">Last 30 Days</SelectItem>
                <SelectItem value="custom">Specific Date</SelectItem>
                <SelectItem value="all">All Time</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Custom Date Picker */}
          {timeframe === 'custom' && (
            <div className="grid gap-2">
              <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Select Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full h-11 justify-start text-left font-bold rounded-xl",
                      !customDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {customDate ? format(customDate, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 rounded-2xl shadow-2xl" align="start">
                  <Calendar
                    mode="single"
                    selected={customDate}
                    onSelect={setCustomDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          )}

          {/* Limit */}
          <div className="grid gap-2">
            <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Row Limit (Optional)</Label>
            <Input
              type="number"
              placeholder="e.g. 100 (Leave empty for all)"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              className="h-11 rounded-xl"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl font-bold h-11">
            Cancel
          </Button>
          <Button 
            onClick={handleExport} 
            disabled={isExporting}
            className="rounded-xl font-black h-11 gap-2 bg-slate-900 hover:bg-slate-800 text-white shadow-lg"
          >
            {isExporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            Generate Report
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ExportDialog;