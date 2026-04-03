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
 * Get initials from name
 */
export const getInitials = (name: string | null | undefined): string => {
  if (!name) return '?';
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};
