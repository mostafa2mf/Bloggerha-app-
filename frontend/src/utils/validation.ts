// Validation utilities using Zod

import { z } from 'zod';
import { validateNationalId, validateIranianMobile } from './string';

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

export type LoginForm = {
  username: string;
  password: string;
};
