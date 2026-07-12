import * as z from 'zod';
import { addDays } from 'date-fns';
import { allBrands } from '@/data/brandData';
import { disposableDomains } from '@/utils/disposableEmailDomains';

const brandNames = allBrands.map(brand => brand.name) as [string, ...string[]];

export const voucherItemSchema = z.object({
  brand: z.enum(brandNames, {
    required_error: "Please select a brand.",
  }),
  gift_card_value: z.coerce.number().min(1, { message: "Amount must be at least 1." }),
  voucher_code: z.string().min(5, { message: "Code must be at least 5 characters." }),
  pin: z.string().optional(),
  expiry_date: z.date({
    required_error: "Expiry Date is required.",
  }).refine((date) => {
    const thirtyDaysFromNow = addDays(new Date(), 30);
    thirtyDaysFromNow.setHours(0, 0, 0, 0);
    const checkDate = new Date(date);
    checkDate.setHours(0, 0, 0, 0);
    return checkDate >= thirtyDaysFromNow;
  }, {
    message: "Must be at least 30 days from today.",
  }),
});

export const bulkFormSchema = z.object({
  full_name: z.string().min(1, { message: "Name is required." }),
  phone_number: z.string().regex(/^\+?\d{10,15}$/, { message: "Invalid WhatsApp number." }),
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
  vouchers: z.array(voucherItemSchema).min(1, "At least one voucher is required."),
  payment_method: z.enum(["UPI", "Bank Transfer"], {
    required_error: "Select a payment method.",
  }),
  upi_id: z.string().optional(),
  bank_account_number: z.string().optional(),
  ifsc_code: z.string().optional(),
  bank_name: z.string().optional(),
  company_name: z.string().optional(), // Honeypot
}).superRefine((data, ctx) => {
  if (data.payment_method === "UPI") {
    if (!data.upi_id || data.upi_id.trim() === "") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "UPI ID is required.",
        path: ["upi_id"],
      });
    }
  } else if (data.payment_method === "Bank Transfer") {
    if (!data.bank_account_number || data.bank_account_number.trim() === "") {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Account Number is required.", path: ["bank_account_number"] });
    }
    if (!data.ifsc_code || data.ifsc_code.trim() === "") {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "IFSC Code is required.", path: ["ifsc_code"] });
    }
    if (!data.bank_name || data.bank_name.trim() === "") {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Bank Name is required.", path: ["bank_name"] });
    }
  }
});

export type BulkVoucherFormValues = z.infer<typeof bulkFormSchema>;