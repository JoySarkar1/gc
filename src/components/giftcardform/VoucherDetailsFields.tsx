import React, { useState, useEffect } from 'react';
import { Control } from 'react-hook-form';
import { format, addDays } from 'date-fns';
import { CalendarIcon, Hash, Key, IndianRupee, Tag, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger, DrawerDescription } from '@/components/ui/drawer';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { VoucherFormValues } from './formSchema.tsx';
import { allBrands } from '@/data/brandData';
import { Badge } from '@/components/ui/badge';

interface VoucherDetailsFieldsProps {
  control: Control<VoucherFormValues>;
}

const VoucherDetailsFields: React.FC<VoucherDetailsFieldsProps> = ({ control }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const thirtyDaysFromNow = addDays(new Date(), 30);
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const DatePickerTrigger = ({ value }: { value?: Date }) => (
    <Button
      type="button"
      variant={"outline"}
      className={cn(
        "w-full h-12 md:h-14 rounded-xl border-slate-100 bg-slate-50/50 text-left font-bold text-sm transition-all hover:bg-white",
        !value && "text-slate-400"
      )}
    >
      <CalendarIcon className="mr-3 h-4 w-4 text-slate-300" />
      {value ? format(value, "dd MMM yyyy") : <span>Select expiry date</span>}
      <ChevronDown className="ml-auto h-4 w-4 opacity-30" />
    </Button>
  );

  const CalendarContent = ({ value, onChange }: { value?: Date, onChange: (date?: Date) => void }) => (
    <Calendar
      mode="single"
      captionLayout="dropdown-buttons"
      fromYear={currentYear}
      toYear={currentYear + 10}
      selected={value}
      onSelect={(date) => {
        onChange(date);
        setIsOpen(false);
      }}
      disabled={(date) => date < thirtyDaysFromNow}
      initialFocus
      className="rounded-xl md:rounded-2xl"
    />
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
      <FormField
        control={control}
        name="brand"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-[10px] md:text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Voucher Brand</FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger className="h-12 md:h-14 rounded-xl border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-primary/20 focus:border-primary transition-all text-sm font-bold">
                  <div className="flex items-center gap-3">
                    <Tag className="h-4 w-4 text-slate-300" />
                    <SelectValue placeholder="Select brand" />
                  </div>
                </SelectTrigger>
              </FormControl>
              <SelectContent className="rounded-2xl shadow-2xl border-slate-100 max-h-[50vh]">
                {allBrands.map((brand) => (
                  <SelectItem key={brand.name} value={brand.name} className="rounded-xl py-3 px-4 my-1">
                    <div className="flex items-center justify-between w-full gap-8">
                      <span className="font-bold text-slate-700 text-sm">{brand.name}</span>
                      <Badge variant="secondary" className="bg-primary/10 text-primary border-none text-[10px] font-black px-2 py-0.5">
                        {(brand.chargePercentage * 100).toFixed(0)}%
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage className="text-[10px] font-bold" />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="gift_card_value"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-[10px] md:text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Voucher Value (₹)</FormLabel>
            <FormControl>
              <div className="relative group">
                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-primary transition-colors" />
                <Input 
                  type="number" 
                  inputMode="numeric"
                  placeholder="e.g. 1000" 
                  {...field} 
                  className="pl-10 h-12 md:h-14 rounded-xl border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-primary/20 focus:border-primary transition-all text-sm font-bold" 
                  value={field.value ?? ''} 
                />
              </div>
            </FormControl>
            <FormMessage className="text-[10px] font-bold" />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="voucher_code"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-[10px] md:text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Voucher Code</FormLabel>
            <FormControl>
              <div className="relative group">
                <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-primary transition-colors" />
                <Input 
                  placeholder="Enter code" 
                  {...field} 
                  className="pl-10 h-12 md:h-14 rounded-xl border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-primary/20 focus:border-primary transition-all font-mono text-sm font-bold" 
                  value={field.value || ''} 
                />
              </div>
            </FormControl>
            <FormMessage className="text-[10px] font-bold" />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="pin"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-[10px] md:text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Voucher PIN (Optional)</FormLabel>
            <FormControl>
              <div className="relative group">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-primary transition-colors" />
                <Input 
                  placeholder="Enter PIN" 
                  {...field} 
                  className="pl-10 h-12 md:h-14 rounded-xl border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-primary/20 focus:border-primary transition-all font-mono text-sm font-bold" 
                  value={field.value || ''} 
                />
              </div>
            </FormControl>
            <FormMessage className="text-[10px] font-bold" />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="expiry_date"
        render={({ field }) => (
          <FormItem className="md:col-span-2">
            <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Expiry Date</FormLabel>
            {isMobile ? (
              <Drawer open={isOpen} onOpenChange={setIsOpen}>
                <DrawerTrigger asChild>
                  <FormControl>
                    <div><DatePickerTrigger value={field.value} /></div>
                  </FormControl>
                </DrawerTrigger>
                <DrawerContent className="rounded-t-[32px] p-4">
                  <DrawerHeader className="pb-4">
                    <DrawerTitle className="text-2xl font-black tracking-tight text-center">Select Expiry Date</DrawerTitle>
                    <DrawerDescription className="text-center font-bold text-slate-400 uppercase tracking-widest text-[10px]">Must be at least 30 days from today</DrawerDescription>
                  </DrawerHeader>
                  <div className="flex justify-center pb-8">
                    <CalendarContent value={field.value} onChange={field.onChange} />
                  </div>
                </DrawerContent>
              </Drawer>
            ) : (
              <Popover open={isOpen} onOpenChange={setIsOpen}>
                <PopoverTrigger asChild>
                  <FormControl>
                    <div><DatePickerTrigger value={field.value} /></div>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 rounded-2xl shadow-2xl border-slate-100" align="start">
                  <CalendarContent value={field.value} onChange={field.onChange} />
                </PopoverContent>
              </Popover>
            )}
            <FormMessage className="text-[10px] font-bold" />
          </FormItem>
        )}
      />
    </div>
  );
};

export default VoucherDetailsFields;