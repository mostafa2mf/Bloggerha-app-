import { z } from "zod";

// Validation constants matching database constraints
export const VALIDATION_LIMITS = {
  campaigns: {
    titleMax: 200,
    descriptionMax: 2000,
  },
  invitations: {
    locationMax: 500,
    descriptionMax: 2000,
    businessNameMax: 200,
  },
  reviews: {
    contentMax: 5000,
  },
  messages: {
    contentMax: 2000,
    subjectMax: 200,
  },
  notifications: {
    titleMax: 200,
    messageMax: 2000,
  },
} as const;

// Campaign validation schema
export const campaignSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "عنوان کمپین الزامی است")
    .max(VALIDATION_LIMITS.campaigns.titleMax, `عنوان کمپین نباید بیش از ${VALIDATION_LIMITS.campaigns.titleMax} کاراکتر باشد`),
  description: z
    .string()
    .trim()
    .min(1, "توضیحات الزامی است")
    .max(VALIDATION_LIMITS.campaigns.descriptionMax, `توضیحات نباید بیش از ${VALIDATION_LIMITS.campaigns.descriptionMax} کاراکتر باشد`),
  budget: z
    .string()
    .min(1, "بودجه الزامی است")
    .refine((val) => {
      const num = parseInt(val.replace(/,/g, ""));
      return !isNaN(num) && num > 0;
    }, "بودجه باید یک عدد مثبت باشد"),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

export type CampaignFormData = z.infer<typeof campaignSchema>;

// Invitation validation schema
export const invitationSchema = z.object({
  bloggerId: z.string().min(1, "انتخاب اینفلوئنسر الزامی است"),
  visitDate: z.string().optional(),
  visitTime: z.string().optional(),
  location: z
    .string()
    .trim()
    .max(VALIDATION_LIMITS.invitations.locationMax, `مکان نباید بیش از ${VALIDATION_LIMITS.invitations.locationMax} کاراکتر باشد`)
    .optional(),
  description: z
    .string()
    .trim()
    .max(VALIDATION_LIMITS.invitations.descriptionMax, `توضیحات نباید بیش از ${VALIDATION_LIMITS.invitations.descriptionMax} کاراکتر باشد`)
    .optional(),
});

export type InvitationFormData = z.infer<typeof invitationSchema>;

// Review validation schema
export const reviewSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "متن ریویو الزامی است")
    .max(VALIDATION_LIMITS.reviews.contentMax, `متن ریویو نباید بیش از ${VALIDATION_LIMITS.reviews.contentMax} کاراکتر باشد`),
  rating: z.number().min(1).max(5),
});

export type ReviewFormData = z.infer<typeof reviewSchema>;

// Message validation schema
export const messageSchema = z.object({
  subject: z
    .string()
    .trim()
    .max(VALIDATION_LIMITS.messages.subjectMax, `موضوع نباید بیش از ${VALIDATION_LIMITS.messages.subjectMax} کاراکتر باشد`)
    .optional(),
  content: z
    .string()
    .trim()
    .min(1, "متن پیام الزامی است")
    .max(VALIDATION_LIMITS.messages.contentMax, `متن پیام نباید بیش از ${VALIDATION_LIMITS.messages.contentMax} کاراکتر باشد`),
  recipient: z.string().optional(),
});

export type MessageFormData = z.infer<typeof messageSchema>;

// Chat message validation schema (simpler, just content)
export const chatMessageSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "پیام نمی‌تواند خالی باشد")
    .max(VALIDATION_LIMITS.messages.contentMax, `پیام نباید بیش از ${VALIDATION_LIMITS.messages.contentMax} کاراکتر باشد`),
});

export type ChatMessageFormData = z.infer<typeof chatMessageSchema>;

// Helper function to get validation error message
export function getValidationError(error: z.ZodError): string {
  return error.errors[0]?.message || "خطای اعتبارسنجی";
}

// Helper to validate and return result
export function validateForm<T>(schema: z.ZodSchema<T>, data: unknown): { success: true; data: T } | { success: false; error: string } {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, error: getValidationError(result.error) };
}

// Profile validation constants
export const PROFILE_LIMITS = {
  blogger: {
    nameMax: 100,
    instagramMax: 200,
    categoryMax: 100,
    bioMax: 500,
    phoneMax: 11,
  },
  business: {
    businessNameMax: 200,
    businessTypeMax: 100,
    cityMax: 100,
    addressMax: 500,
    phoneMax: 11,
    websiteMax: 200,
    instagramMax: 200,
    descriptionMax: 1000,
  },
} as const;

// Blogger profile edit validation schema
export const bloggerProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "نام باید حداقل ۲ کاراکتر باشد")
    .max(PROFILE_LIMITS.blogger.nameMax, `نام نباید بیشتر از ${PROFILE_LIMITS.blogger.nameMax} کاراکتر باشد`)
    .regex(/^[\u0600-\u06FF\s]+$|^[a-zA-Z\s]+$/, "نام فقط باید شامل حروف باشد"),
  age: z
    .string()
    .refine((val) => val === "" || (parseInt(val) >= 18 && parseInt(val) <= 100), "سن باید بین ۱۸ تا ۱۰۰ باشد")
    .optional(),
  instagram: z
    .string()
    .trim()
    .max(PROFILE_LIMITS.blogger.instagramMax, `لینک اینستاگرام نباید بیشتر از ${PROFILE_LIMITS.blogger.instagramMax} کاراکتر باشد`)
    .optional(),
  followers: z
    .string()
    .refine((val) => val === "" || (!isNaN(parseInt(val.replace(/,/g, ""))) && parseInt(val.replace(/,/g, "")) >= 0), "تعداد فالوور باید عدد مثبت باشد")
    .optional(),
  category: z
    .string()
    .trim()
    .max(PROFILE_LIMITS.blogger.categoryMax, `حوزه فعالیت نباید بیشتر از ${PROFILE_LIMITS.blogger.categoryMax} کاراکتر باشد`)
    .optional(),
  phone: z
    .string()
    .trim()
    .refine((val) => val === "" || /^09\d{9}$/.test(val), "شماره تلفن باید با ۰۹ شروع شود و ۱۱ رقم باشد")
    .optional(),
  bio: z
    .string()
    .trim()
    .max(PROFILE_LIMITS.blogger.bioMax, `بیو نباید بیشتر از ${PROFILE_LIMITS.blogger.bioMax} کاراکتر باشد`)
    .optional(),
});

export type BloggerProfileFormData = z.infer<typeof bloggerProfileSchema>;

// Business profile edit validation schema
export const businessProfileSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, "نام بیزینس باید حداقل ۲ کاراکتر باشد")
    .max(PROFILE_LIMITS.business.businessNameMax, `نام بیزینس نباید بیشتر از ${PROFILE_LIMITS.business.businessNameMax} کاراکتر باشد`),
  businessType: z
    .string()
    .trim()
    .max(PROFILE_LIMITS.business.businessTypeMax, `نوع فعالیت نباید بیشتر از ${PROFILE_LIMITS.business.businessTypeMax} کاراکتر باشد`)
    .optional(),
  city: z
    .string()
    .trim()
    .max(PROFILE_LIMITS.business.cityMax, `شهر نباید بیشتر از ${PROFILE_LIMITS.business.cityMax} کاراکتر باشد`)
    .optional(),
  address: z
    .string()
    .trim()
    .max(PROFILE_LIMITS.business.addressMax, `آدرس نباید بیشتر از ${PROFILE_LIMITS.business.addressMax} کاراکتر باشد`)
    .optional(),
  phone: z
    .string()
    .trim()
    .refine((val) => val === "" || /^0\d{10}$/.test(val), "شماره تلفن باید ۱۱ رقم و با ۰ شروع شود")
    .optional(),
  website: z
    .string()
    .trim()
    .max(PROFILE_LIMITS.business.websiteMax, `وب‌سایت نباید بیشتر از ${PROFILE_LIMITS.business.websiteMax} کاراکتر باشد`)
    .optional(),
  instagram: z
    .string()
    .trim()
    .max(PROFILE_LIMITS.business.instagramMax, `اینستاگرام نباید بیشتر از ${PROFILE_LIMITS.business.instagramMax} کاراکتر باشد`)
    .optional(),
  description: z
    .string()
    .trim()
    .max(PROFILE_LIMITS.business.descriptionMax, `توضیحات نباید بیشتر از ${PROFILE_LIMITS.business.descriptionMax} کاراکتر باشد`)
    .optional(),
});

export type BusinessProfileFormData = z.infer<typeof businessProfileSchema>;
