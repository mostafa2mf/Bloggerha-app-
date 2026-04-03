// String utilities

/**
 * Normalize phone number by removing spaces and converting Persian/Arabic digits
 */
export const normalizePhone = (phone: string): string => {
  // Remove all non-digit characters except +
  let normalized = phone.replace(/[^\d+]/g, '');
  
  // Convert Persian/Arabic digits to English
  const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
  const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
  
  for (let i = 0; i < 10; i++) {
    normalized = normalized.replace(new RegExp(persianDigits[i], 'g'), i.toString());
    normalized = normalized.replace(new RegExp(arabicDigits[i], 'g'), i.toString());
  }
  
  return normalized;
};

/**
 * Normalize username to lowercase and trim
 */
export const normalizeUsername = (username: string): string => {
  return username.toLowerCase().trim();
};

/**
 * Generate internal email from username (for Supabase auth)
 */
export const generateInternalEmail = (username: string): string => {
  return `${normalizeUsername(username)}@bloggerha.internal`;
};

/**
 * Convert empty string to null
 */
export const toNullableString = (value: string | undefined | null): string | null => {
  if (!value || value.trim() === '') {
    return null;
  }
  return value.trim();
};

/**
 * Format currency (IRR)
 */
export const formatCurrency = (amount: number, currency: string = 'IRR'): string => {
  if (currency === 'IRR') {
    return amount.toLocaleString('fa-IR') + ' تومان';
  }
  return amount.toLocaleString() + ' ' + currency;
};

/**
 * Format number with Persian/English digits based on locale
 */
export const formatNumber = (num: number, locale: 'fa' | 'en' = 'fa'): string => {
  if (locale === 'fa') {
    return num.toLocaleString('fa-IR');
  }
  return num.toLocaleString('en-US');
};

/**
 * Truncate text with ellipsis
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
};

/**
 * Get initials from name
 */
export const getInitials = (name: string | null | undefined): string => {
  if (!name) return '?';
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

/**
 * Validate Iranian national ID (code melli)
 */
export const validateNationalId = (nationalId: string): boolean => {
  if (!/^\d{10}$/.test(nationalId)) return false;
  
  // Check for invalid patterns
  if (/^(\d)\1{9}$/.test(nationalId)) return false;
  
  const check = parseInt(nationalId[9]);
  let sum = 0;
  
  for (let i = 0; i < 9; i++) {
    sum += parseInt(nationalId[i]) * (10 - i);
  }
  
  const remainder = sum % 11;
  
  return remainder < 2 ? check === remainder : check === 11 - remainder;
};

/**
 * Validate Iranian mobile number
 */
export const validateIranianMobile = (phone: string): boolean => {
  const normalized = normalizePhone(phone);
  return /^(\+98|0)?9\d{9}$/.test(normalized);
};

/**
 * Format relative time
 */
export const formatRelativeTime = (date: string | Date, locale: 'fa' | 'en' = 'fa'): string => {
  const now = new Date();
  const then = new Date(date);
  const diffMs = now.getTime() - then.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  
  if (locale === 'fa') {
    if (diffMins < 1) return 'همین الان';
    if (diffMins < 60) return `${formatNumber(diffMins, 'fa')} دقیقه پیش`;
    if (diffHours < 24) return `${formatNumber(diffHours, 'fa')} ساعت پیش`;
    if (diffDays < 7) return `${formatNumber(diffDays, 'fa')} روز پیش`;
    return then.toLocaleDateString('fa-IR');
  }
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return then.toLocaleDateString('en-US');
};
