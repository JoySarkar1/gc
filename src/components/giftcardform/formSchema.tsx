import * as z from 'zod';
import { addDays } from 'date-fns';
import { allBrands } from '@/data/brandData';
import { disposableDomains } from '@/utils/disposableEmailDomains';
import { brandCharges } from '@/utils/payoutCalculator';

export { brandCharges };

const brandNames = allBrands.map(brand => brand.name) as [string, ...string[]];

export const formSchema = z.object({
  full_name: z.string().min(1, { message: "Name is required." }),
  phone_number: z.string().regex(/^\+?\d{10,15}$/, { message: "Invalid mobile number format." }),
  email: z.string().email({ message: "Invalid email address." })
    .optional()
    .or(z.literal(''))
    .refine((email) => {
      if (!email) return true;
      const domain = email.split('@')[1];
      return !disposableDomains.includes(domain);
    }, {
      message: "Disposable email domains are not allowed.",
    }),
  brand: z.enum(brandNames, {
    required_error: "Please select a voucher brand.",
  }),
  gift_card_value: z.coerce.number().min(1, { message: "Amount must be at least 1." }),
  voucher_code: z.string().min(5, { message: "Voucher Code must be at least 5 characters." }),
  pin: z.string().optional(),
  expiry_date: z.date({
    required_error: "Expiry Date is required.",
  }).refine((date) => {
    const thirtyDaysFromNow = addDays(new Date(), 30);
    thirtyDaysFromNow.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);
    return date >= thirtyDaysFromNow;
  }, {
    message: "Expiry Date must be at least 30 days from today.",
  }),
  additional_info: z.string().optional(),
  payment_method: z.enum(["UPI", "Bank Transfer"], {
    required_error: "Please select a preferred payment method.",
  }),
  upi_id: z.string().optional(),
  bank_account_number: z.string().optional(),
  ifsc_code: z.string().optional(),
  bank_name: z.string().optional(),
  transaction_id: z.string().optional(),
  company_name: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.payment_method === "UPI") {
    if (!data.upi_id || data.upi_id.trim() === "") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "UPI ID is required if UPI is selected.",
        path: ["upi_id"],
      });
    }
  } else if (data.payment_method === "Bank Transfer") {
    if (!data.bank_account_number || data.bank_account_number.trim() === "") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Bank Account Number is required if Bank Transfer is selected.",
        path: ["bank_account_number"],
      });
    }
    if (!data.ifsc_code || data.ifsc_code.trim() === "") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "IFSC Code is required if Bank Transfer is selected.",
        path: ["ifsc_code"],
      });
    }
    if (!data.bank_name || data.bank_name.trim() === "") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Bank Name is required if Bank Transfer is selected.",
        path: ["bank_name"],
      });
    }
  }
});

export type VoucherFormValues = z.infer<typeof formSchema>;