import { supabase } from "@/integrations/supabase/client";

interface SendEmailParams {
  email: string;
  type: "approval" | "rejection";
  entityType: "blogger" | "business" | "campaign";
  userName?: string;
}

export const sendEmailNotification = async (params: SendEmailParams): Promise<boolean> => {
  try {
    const { data, error } = await supabase.functions.invoke("send-email-notification", {
      body: params,
    });

    if (error) {
      console.error("Error sending email notification:", error);
      return false;
    }

    console.log("Email notification sent:", data);
    return true;
  } catch (error) {
    console.error("Error invoking email function:", error);
    return false;
  }
};
