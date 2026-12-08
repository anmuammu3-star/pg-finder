import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const userSignupSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required'),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z
    .string()
    .trim()
    .min(10, 'Enter a valid 10-digit mobile number')
    .max(15, 'Phone number is too long'),
  city: z.string().trim().min(2, 'Preferred city is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type UserSignupFormValues = z.infer<typeof userSignupSchema>;

export const ownerSignupSchema = z.object({
  fullName: z.string().trim().min(2, 'Owner name is required'),
  businessName: z.string().trim().min(2, 'PG / brand name is required'),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z
    .string()
    .trim()
    .min(10, 'Enter a valid 10-digit mobile number')
    .max(15, 'Phone number is too long'),
  city: z.string().trim().min(2, 'Operating city is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type OwnerSignupFormValues = z.infer<typeof ownerSignupSchema>;

export const pgFormSchema = z
  .object({
    title: z.string().trim().min(4, 'Property title must be at least 4 characters'),
    description: z
      .string()
      .trim()
      .min(20, 'Please add a short description (at least 20 characters)'),
    address: z.string().trim().min(5, 'Street address is required'),
    area: z.string().trim().min(2, 'Locality / area is required'),
    city: z.string().trim().min(2, 'City is required'),
    rentMin: z.coerce.number().min(1000, 'Minimum rent must be at least ₹1,000'),
    rentMax: z.coerce.number().min(1000, 'Maximum rent must be at least ₹1,000'),
    securityDeposit: z.coerce.number().min(0, 'Deposit cannot be negative'),
    noticePeriodDays: z.coerce.number().min(0).max(90),
  })
  .refine((val) => val.rentMax >= val.rentMin, {
    message: 'Maximum rent must be greater than or equal to minimum rent',
    path: ['rentMax'],
  });

export type PGFormValues = z.infer<typeof pgFormSchema>;
