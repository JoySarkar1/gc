import React from 'react';
import { Button } from '@/components/ui/button';
import { Filter, CalendarIcon } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { VoucherSubmission } from '@/hooks/useVoucherSubmissions';
import { allBrands } from '@/data/brandData';

interface DashboardSubmissionFiltersProps {
  statusFilter: VoucherSubmission['status'] | 'All';
  setStatusFilter: (status: VoucherSubmission['status'] | 'All') => void;
  brandFilter: string | 'All';
  setBrandFilter: (brand: string | 'All') => void;
  minAmountFilter: string;
  setMinAmountFilter: (amount: string) => void;
  maxAmountFilter: string;
  setMaxAmountFilter: (amount: string) => void;
  startDateFilter: Date | undefined;
  setStartDateFilter: (date: Date | undefined) => void;
  endDateFilter: Date | undefined;
  setEndDateFilter: (date: Date | undefined) => void;
  idSearchQuery: string;
  setIdSearchQuery: (query: string) => void;
  paymentStatusFilter: VoucherSubmission['payment_status'] | 'All';
  setPaymentStatusFilter: (status: VoucherSubmission['payment_status'] | 'All') => void;
  onApplyFilters: () => void;
  onClearFilters: () => void;
  isSheetOpen: boolean;
  setIsSheetOpen: (open: boolean) => void;
}

const allStatuses: VoucherSubmission['status'][] = ['pending', 'approved', 'rejected'];
const allPaymentStatuses: VoucherSubmission['payment_status'][] = ['pending_payment', 'payment_done'];

const DashboardSubmissionFilters: React.FC<DashboardSubmissionFiltersProps> = ({
  statusFilter,
  setStatusFilter,
  brandFilter,
  setBrandFilter,
  minAmountFilter,
  setMinAmountFilter,
  maxAmountFilter,
  setMaxAmountFilter,
  startDateFilter,
  setStartDateFilter,
  endDateFilter,
  setEndDateFilter,
  idSearchQuery,
  setIdSearchQuery,
  paymentStatusFilter,
  setPaymentStatusFilter,
  onApplyFilters,
  onClearFilters,
  isSheetOpen,
  setIsSheetOpen,
}) => {
  const [isStartDatePopoverOpen, setIsStartDatePopoverOpen] = React.useState(false);
  const [isEndDatePopoverOpen, setIsEndDatePopoverOpen] = React.useState(false);

  return (
    <Sheet
      open={isSheetOpen}
      onOpenChange={(open) => {
        if (!open) {
          setIsStartDatePopoverOpen(false);
          setIsEndDatePopoverOpen(false);
        }
        setIsSheetOpen(open);
      }}
    >
      <SheetContent side="right" className="w-[350px] sm:w-[400px] z-[60]">
        <SheetHeader>
          <SheetTitle>Filter Submissions</SheetTitle>
          <SheetDescription>
            Apply filters to narrow down the voucher submissions.
          </SheetDescription>
        </SheetHeader>
        <div className="grid gap-6 py-4">
          {/* ID Search Filter */}
          <div className="grid gap-2">
            <Label htmlFor="id-search">Search by ID</Label>
            <Input
              id="id-search"
              placeholder="Enter ID or part of ID"
              value={idSearchQuery}
              onChange={(e) => setIdSearchQuery(e.target.value)}
            />
          </div>

          {/* Status Filter */}
          <div className="grid gap-2">
            <Label htmlFor="status-filter">Status</Label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger id="status-filter">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent className="z-[70]">
                <SelectItem value="All">All Statuses</SelectItem>
                {allStatuses.map(status => (
                  <SelectItem key={status} value={status}>{status}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Payment Status Filter */}
          <div className="grid gap-2">
            <Label htmlFor="payment-status-filter">Payment Status</Label>
            <Select value={paymentStatusFilter} onValueChange={setPaymentStatusFilter}>
              <SelectTrigger id="payment-status-filter">
                <SelectValue placeholder="Select payment status" />
              </SelectTrigger>
              <SelectContent className="z-[70]">
                <SelectItem value="All">All Payment Statuses</SelectItem>
                {allPaymentStatuses.map(pStatus => (
                  <SelectItem key={pStatus} value={pStatus}>
                    {pStatus === 'pending_payment' ? 'Pending Payment' : 'Payment Done'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Brand Filter */}
          <div className="grid gap-2">
            <Label htmlFor="brand-filter">Voucher Brand</Label>
            <Select value={brandFilter} onValueChange={setBrandFilter}>
              <SelectTrigger id="brand-filter">
                <SelectValue placeholder="Select brand" />
              </SelectTrigger>
              <SelectContent className="z-[70]">
                <SelectItem value="All">All Brands</SelectItem>
                {allBrands.map(brand => (
                  <SelectItem key={brand.name} value={brand.name}>{brand.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Amount Range Filter */}
          <div className="grid gap-2">
            <Label>Amount Range (₹)</Label>
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder="Min"
                value={minAmountFilter}
                onChange={(e) => setMinAmountFilter(e.target.value)}
              />
              <Input
                type="number"
                placeholder="Max"
                value={maxAmountFilter}
                onChange={(e) => setMaxAmountFilter(e.target.value)}
              />
            </div>
          </div>

          {/* Submission Date Range Filter */}
          <div className="grid gap-2">
            <Label>Submission Date Range</Label>
            <div className="flex flex-col sm:flex-row gap-2">
              <Popover 
                open={isStartDatePopoverOpen} 
                onOpenChange={setIsStartDatePopoverOpen}
                modal={true}
              >
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !startDateFilter && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {startDateFilter ? format(startDateFilter, "dd/MM/yyyy") : <span>Start Date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 z-[100] pointer-events-auto" align="start">
                  <Calendar
                    mode="single"
                    selected={startDateFilter}
                    onSelect={(date) => {
                      setStartDateFilter(date);
                      setIsStartDatePopoverOpen(false);
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <Popover 
                open={isEndDatePopoverOpen} 
                onOpenChange={setIsEndDatePopoverOpen}
                modal={true}
              >
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !endDateFilter && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {endDateFilter ? format(endDateFilter, "dd/MM/yyyy") : <span>End Date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 z-[100] pointer-events-auto" align="start">
                  <Calendar
                    mode="single"
                    selected={endDateFilter}
                    onSelect={(date) => {
                      setEndDateFilter(date);
                      setIsEndDatePopoverOpen(false);
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <Button variant="outline" onClick={onClearFilters}>Clear Filters</Button>
          <Button onClick={onApplyFilters}>Apply Filters</Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default DashboardSubmissionFilters;