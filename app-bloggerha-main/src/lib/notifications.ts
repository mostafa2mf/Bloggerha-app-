import { supabase } from "@/integrations/supabase/client";

interface NotificationData {
  userId: string;
  title: string;
  message: string;
  type?: "info" | "success" | "warning" | "error";
  relatedId?: string;
}

export const sendNotification = async (data: NotificationData) => {
  try {
    const { error } = await supabase.from("notifications").insert({
      user_id: data.userId,
      title: data.title,
      message: data.message,
      type: data.type || "info",
      related_id: data.relatedId,
    });

    if (error) {
      console.error("Error sending notification:", error);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Error sending notification:", error);
    return false;
  }
};

export const sendApprovalNotification = async (userId: string, entityType: string) => {
  const titles: Record<string, string> = {
    blogger: "پروفایل شما تایید شد",
    business: "پروفایل شما تایید شد",
    campaign: "کمپین شما تایید شد",
    review: "ریویو شما تایید شد",
    invitation: "دعوت پذیرفته شد",
  };

  const messages: Record<string, string> = {
    blogger: "پروفایل بلاگر شما توسط ادمین تایید شد و اکنون فعال است.",
    business: "پروفایل بیزینس شما توسط ادمین تایید شد و اکنون فعال است.",
    campaign: "کمپین شما توسط ادمین تایید شد و اکنون فعال است.",
    review: "ریویو شما توسط ادمین تایید و منتشر شد.",
    invitation: "دعوت شما توسط اینفلوئنسر پذیرفته شد.",
  };

  return sendNotification({
    userId,
    title: titles[entityType] || "تایید شد",
    message: messages[entityType] || "درخواست شما تایید شد.",
    type: "success",
  });
};

export const sendRejectionNotification = async (userId: string, entityType: string) => {
  const titles: Record<string, string> = {
    blogger: "درخواست رد شد",
    business: "درخواست رد شد",
    campaign: "کمپین رد شد",
    review: "ریویو رد شد",
    invitation: "دعوت رد شد",
  };

  const messages: Record<string, string> = {
    blogger: "متأسفانه درخواست ثبت‌نام بلاگر شما رد شد.",
    business: "متأسفانه درخواست ثبت‌نام بیزینس شما رد شد.",
    campaign: "متأسفانه کمپین شما توسط ادمین رد شد.",
    review: "متأسفانه ریویو شما توسط ادمین رد شد.",
    invitation: "متأسفانه دعوت شما توسط اینفلوئنسر رد شد.",
  };

  return sendNotification({
    userId,
    title: titles[entityType] || "رد شد",
    message: messages[entityType] || "متأسفانه درخواست شما رد شد.",
    type: "error",
  });
};
