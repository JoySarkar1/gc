import React from 'react';
import { Control } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { User, Phone, Mail } from 'lucide-react';

interface PersonalDetailsFieldsProps {
  control: Control<any>;
}

const PersonalDetailsFields: React.FC<PersonalDetailsFieldsProps> = ({ control }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
      <FormField
        control={control}
        name="full_name"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-[10px] md:text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Full Name</FormLabel>
            <FormControl>
              <div className="relative group">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-primary transition-colors" />
                <Input 
                  placeholder="Enter your name" 
                  {...field} 
                  className="pl-10 h-12 md:h-14 rounded-xl border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-primary/20 focus:border-primary transition-all text-sm font-bold" 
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
        name="phone_number"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-[10px] md:text-xs font-black uppercase tracking-widest text-slate-400 ml-1">WhatsApp Number</FormLabel>
            <FormControl>
              <div className="relative group">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-primary transition-colors" />
                <Input 
                  type="tel" 
                  inputMode="tel"
                  placeholder="+91" 
                  {...field} 
                  className="pl-10 h-12 md:h-14 rounded-xl border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-primary/20 focus:border-primary transition-all text-sm font-bold" 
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
        name="email"
        render={({ field }) => (
          <FormItem className="md:col-span-2">
            <FormLabel className="text-[10px] md:text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Email Address (Optional)</FormLabel>
            <FormControl>
              <div className="relative group">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-primary transition-colors" />
                <Input 
                  type="email" 
                  inputMode="email"
                  placeholder="name@example.com" 
                  {...field} 
                  className="pl-10 h-12 md:h-14 rounded-xl border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-primary/20 focus:border-primary transition-all text-sm font-bold" 
                  value={field.value || ''} 
                />
              </div>
            </FormControl>
            <FormMessage className="text-[10px] font-bold" />
          </FormItem>
        )}
      />
    </div>
  );
};

export default PersonalDetailsFields;