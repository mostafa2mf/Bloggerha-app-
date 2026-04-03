// Validation utilities using Zod

import { z } from 'zod';
import { validateNationalId, validateIranianMobile, normalizePhone } from './string';

// Custom Zod refinements
export const nationalIdSchema = z.string().refine(
  (val) => validateNationalId(val),
  { message: 'Invalid national ID / کد ملی نامعتبر است' }
);

export const iranianMobileSchema = z.string().refine(
  (val) => validateIranianMobile(val),
  { message: 'Invalid mobile number / شماره موبایل نامعتبر است' }
);

export const usernameSchema = z.string()
  .min(3, 'Username must be at least 3 characters / نام کاربری باید حداقل ۳ کاراکتر باشد')
  .max(30, 'Username must be at most 30 characters / نام کاربری باید حداکثر ۳۰ کاراکتر باشد')
  .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores');

export const passwordSchema = z.string()
  .min(8, 'Password must be at least 8 characters / رمز عبور باید حداقل ۸ کاراکتر باشد');

export const emailSchema = z.string().email('Invalid email / ایمیل نامعتبر');

// Common form schemas
export const bloggerRegistrationSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  username: usernameSchema,
  nationalId: nationalIdSchema,
  phone: iranianMobileSchema,
  instagramLink: z.string().optional(),
  followersRange: z.string().min(1, 'Please select followers range'),
  password: passwordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match / رمز عبور و تکرار آن یکسان نیستند',
  path: ['confirmPassword'],
});

export const businessRegistrationSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  username: usernameSchema,
  nationalId: nationalIdSchema,
  phone: iranianMobileSchema,
  businessName: z.string().min(2, 'Business name is required'),
  businessAddress: z.string().optional(),
  instagramLink: z.string().optional(),
  password: passwordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match / رمز عبور و تکرار آن یکسان نیستند',
  path: ['confirmPassword'],
});

export const loginSchema = z.object({
  username: z.string().min(3, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

export type BloggerRegistrationForm = z.infer<typeof bloggerRegistrationSchema>;
export type BusinessRegistrationForm = z.infer<typeof businessRegistrationSchema>;
export type LoginForm = z.infer<typeof loginSchema>;
