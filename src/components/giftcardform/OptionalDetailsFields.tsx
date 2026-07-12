import React from 'react';
import { Control } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from "@/components/ui/textarea";

interface OptionalDetailsFieldsProps {
  control: Control<any>;
}

const OptionalDetailsFields: React.FC<OptionalDetailsFieldsProps> = ({ control }) => {
  return (
    <FormField
      control={control}
      name="additional_info"
      render={({ field }) => (
        <FormItem>
          <FormLabel className="text-[9px] md:text-xs font-black uppercase tracking-widest text-slate-400">Additional Info (Optional)</FormLabel>
          <FormControl>
            <Textarea
              placeholder="Notes"
              className="resize-none min-h-[80px] rounded-xl border-slate-100 focus:ring-primary p-3 text-xs"
              {...field}
              autoComplete="off"
              value={field.value || ''}
            />
          </FormControl>
          <FormMessage className="text-[9px]" />
        </FormItem>
      )}
    />
  );
};

export default OptionalDetailsFields;