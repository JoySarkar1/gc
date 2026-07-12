import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { VoucherSubmissionFilters } from '@/hooks/useVoucherSubmissions';
import { allBrands } from '@/data/brandData';

interface VoucherFiltersProps {
  filters: VoucherSubmissionFilters;
  onFilterChange: (filters: VoucherSubmissionFilters) => void;
}

const STATUSES = [
  { label: 'All Statuses', value: 'All' },
  { label: 'Pending', value: 'pending' },
  { label: 'Approved', value: 'approved' },
  { label: 'Rejected', value: 'rejected' },
];

const PAYMENT_STATUSES = [
  { label: 'All Payment Statuses', value: 'All' },
  { label: 'Pending Payment', value: 'pending_payment' },
  { label: 'Payment Done', value: 'payment_done' },
];

export const VoucherFilters: React.FC<VoucherFiltersProps> = ({ filters, onFilterChange }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-slate-50 rounded-xl border border-slate-200">
      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase text-slate-500">Brand</Label>
        <Select 
          value={filters.brand || 'All'} 
          onValueChange={(value) => onFilterChange({ ...filters, brand: value })}
        >
          <SelectTrigger className="bg-white">
            <SelectValue placeholder="Filter by Brand" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Brands</SelectItem>
            {allBrands.map((brand) => (
              <SelectItem key={brand.name} value={brand.name}>
                {brand.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase text-slate-500">Status</Label>
        <Select 
          value={filters.status || 'All'} 
          onValueChange={(value) => onFilterChange({ ...filters, status: value as any })}
        >
          <SelectTrigger className="bg-white">
            <SelectValue placeholder="Filter by Status" />
          </SelectTrigger>
          <SelectContent>
            {STATUSES.map((status) => (
              <SelectItem key={status.value} value={status.value}>
                {status.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase text-slate-500">Payment Status</Label>
        <Select 
          value={filters.paymentStatus || 'All'} 
          onValueChange={(value) => onFilterChange({ ...filters, paymentStatus: value as any })}
        >
          <SelectTrigger className="bg-white">
            <SelectValue placeholder="Filter by Payment" />
          </SelectTrigger>
          <SelectContent>
            {PAYMENT_STATUSES.map((status) => (
              <SelectItem key={status.value} value={status.value}>
                {status.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};