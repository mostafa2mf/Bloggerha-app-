// Persian (Farsi) text strings
// RTL language support

export const STRINGS = {
  // App
  app_name: 'بلاگرها',
  
  // Auth
  login: 'ورود',
  logout: 'خروج',
  register: 'ثبت‌نام',
  register_as_blogger: 'ثبت‌نام به عنوان بلاگر',
  register_as_business: 'ثبت‌نام به عنوان کسب و کار',
  forgot_password: 'فراموشی رمز عبور',
  reset_password: 'بازیابی رمز عبور',
  email: 'ایمیل',
  password: 'رمز عبور',
  confirm_password: 'تکرار رمز عبور',
  username: 'نام کاربری',
  
  // Profile fields
  first_name: 'نام',
  last_name: 'نام خانوادگی',
  phone: 'شماره تلفن',
  national_id: 'کد ملی',
  instagram_link: 'لینک اینستاگرام',
  followers_range: 'تعداد فالوور',
  business_name: 'نام کسب و کار',
  business_address: 'آدرس کسب و کار',
  bio: 'درباره من',
  
  // Dashboard
  dashboard: 'داشبورد',
  blogger_panel: 'پنل بلاگر',
  business_panel: 'پنل کسب و کار',
  welcome: 'خوش آمدید',
  
  // Navigation
  home: 'خانه',
  explore: 'کاوش',
  messages: 'پیام‌ها',
  profile: 'پروفایل',
  settings: 'تنظیمات',
  invitations: 'دعوت‌نامه‌ها',
  reviews: 'نظرات',
  campaigns: 'کمپین‌ها',
  
  // Status
  pending: 'در انتظار تایید',
  approved: 'تایید شده',
  rejected: 'رد شده',
  blocked: 'مسدود شده',
  
  // Messages
  pending_approval_title: 'حساب در انتظار تایید',
  pending_approval_message: 'حساب کاربری شما در حال بررسی است. پس از تایید توسط تیم پشتیبانی، به داشبورد دسترسی خواهید داشت.',
  rejected_title: 'حساب رد شده',
  rejected_message: 'متأسفانه درخواست ثبت‌نام شما رد شده است. برای اطلاعات بیشتر با پشتیبانی تماس بگیرید.',
  blocked_title: 'حساب مسدود',
  blocked_message: 'حساب کاربری شما مسدود شده است. برای اطلاعات بیشتر با پشتیبانی تماس بگیرید.',
  
  // Errors
  error_generic: 'خطایی رخ داده است. لطفاً دوباره تلاش کنید.',
  error_network: 'خطا در اتصال به اینترنت',
  error_invalid_credentials: 'نام کاربری یا رمز عبور اشتباه است.',
  error_username_taken: 'این نام کاربری قبلاً ثبت شده است.',
  error_phone_taken: 'این شماره تلفن قبلاً ثبت شده است.',
  error_national_id_taken: 'این کد ملی قبلاً ثبت شده است.',
  error_weak_password: 'رمز عبور باید حداقل ۸ کاراکتر باشد.',
  
  // Success
  success_registration: 'ثبت‌نام با موفقیت انجام شد. حساب شما در انتظار تایید است.',
  success_login: 'ورود موفقیت‌آمیز',
  success_logout: 'خروج موفقیت‌آمیز',
  success_profile_updated: 'پروفایل با موفقیت به‌روزرسانی شد.',
  
  // Actions
  submit: 'ارسال',
  cancel: 'انصراف',
  save: 'ذخیره',
  edit: 'ویرایش',
  delete: 'حذف',
  confirm: 'تایید',
  retry: 'تلاش مجدد',
  continue: 'ادامه',
  back: 'بازگشت',
  
  // Empty states
  no_messages: 'پیامی موجود نیست',
  no_invitations: 'دعوت‌نامه‌ای موجود نیست',
  no_reviews: 'نظری موجود نیست',
  no_campaigns: 'کمپینی موجود نیست',
  
  // Loading
  loading: 'در حال بارگذاری...',
  refreshing: 'در حال به‌روزرسانی...',
  
  // Validation
  required_field: 'این فیلد الزامی است',
  invalid_phone: 'شماره تلفن نامعتبر است',
  invalid_national_id: 'کد ملی باید ۱۰ رقم باشد',
  invalid_username: 'نام کاربری باید بین ۳ تا ۳۰ کاراکتر باشد',
  passwords_not_match: 'رمز عبور و تکرار آن یکسان نیستند',
  
  // Profile
  edit_profile: 'ویرایش پروفایل',
  change_avatar: 'تغییر تصویر پروفایل',
  select_image: 'انتخاب تصویر',
  take_photo: 'گرفتن عکس',
} as const;

export type StringKey = keyof typeof STRINGS;
