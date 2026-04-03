import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface EmailNotificationRequest {
  email: string;
  type: "approval" | "rejection";
  entityType: "blogger" | "business" | "campaign";
  userName?: string;
}

const getEmailContent = (type: "approval" | "rejection", entityType: string, userName?: string) => {
  const name = userName || "کاربر گرامی";
  
  if (type === "approval") {
    switch (entityType) {
      case "blogger":
        return {
          subject: "🎉 تبریک! پروفایل بلاگر شما تایید شد",
          html: `
            <div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h1 style="color: #10b981; text-align: center;">تبریک ${name}!</h1>
              <p style="font-size: 16px; line-height: 1.8;">
                با خوشحالی به اطلاع شما می‌رسانیم که پروفایل بلاگر شما توسط تیم ما بررسی و <strong style="color: #10b981;">تایید</strong> شد.
              </p>
              <p style="font-size: 16px; line-height: 1.8;">
                اکنون می‌توانید به داشبورد خود دسترسی داشته باشید و از امکانات پلتفرم استفاده کنید.
              </p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="#" style="background-color: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold;">
                  ورود به داشبورد
                </a>
              </div>
              <p style="color: #666; font-size: 14px;">با تشکر،<br>تیم پشتیبانی</p>
            </div>
          `,
        };
      case "business":
        return {
          subject: "🎉 تبریک! پروفایل بیزینس شما تایید شد",
          html: `
            <div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h1 style="color: #10b981; text-align: center;">تبریک ${name}!</h1>
              <p style="font-size: 16px; line-height: 1.8;">
                با خوشحالی به اطلاع شما می‌رسانیم که پروفایل بیزینس شما توسط تیم ما بررسی و <strong style="color: #10b981;">تایید</strong> شد.
              </p>
              <p style="font-size: 16px; line-height: 1.8;">
                اکنون می‌توانید به داشبورد خود دسترسی داشته باشید و کمپین‌های خود را ایجاد و مدیریت کنید.
              </p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="#" style="background-color: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold;">
                  ورود به داشبورد
                </a>
              </div>
              <p style="color: #666; font-size: 14px;">با تشکر،<br>تیم پشتیبانی</p>
            </div>
          `,
        };
      case "campaign":
        return {
          subject: "✅ کمپین شما تایید شد",
          html: `
            <div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h1 style="color: #10b981; text-align: center;">کمپین شما فعال شد!</h1>
              <p style="font-size: 16px; line-height: 1.8;">
                کمپین شما توسط تیم ما بررسی و <strong style="color: #10b981;">تایید</strong> شد.
              </p>
              <p style="font-size: 16px; line-height: 1.8;">
                اکنون کمپین شما فعال است و بلاگرها می‌توانند آن را مشاهده کنند.
              </p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="#" style="background-color: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold;">
                  مشاهده کمپین
                </a>
              </div>
              <p style="color: #666; font-size: 14px;">با تشکر،<br>تیم پشتیبانی</p>
            </div>
          `,
        };
      default:
        return {
          subject: "درخواست شما تایید شد",
          html: `<p>درخواست شما تایید شد.</p>`,
        };
    }
  } else {
    // Rejection emails
    switch (entityType) {
      case "blogger":
        return {
          subject: "❌ متأسفانه درخواست ثبت‌نام شما رد شد",
          html: `
            <div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h1 style="color: #ef4444; text-align: center;">${name} عزیز</h1>
              <p style="font-size: 16px; line-height: 1.8;">
                متأسفانه پس از بررسی، درخواست ثبت‌نام بلاگر شما <strong style="color: #ef4444;">رد</strong> شد.
              </p>
              <p style="font-size: 16px; line-height: 1.8;">
                در صورت داشتن سوال یا نیاز به اطلاعات بیشتر، لطفاً با پشتیبانی تماس بگیرید.
              </p>
              <p style="color: #666; font-size: 14px;">با تشکر،<br>تیم پشتیبانی</p>
            </div>
          `,
        };
      case "business":
        return {
          subject: "❌ متأسفانه درخواست ثبت‌نام شما رد شد",
          html: `
            <div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h1 style="color: #ef4444; text-align: center;">${name} عزیز</h1>
              <p style="font-size: 16px; line-height: 1.8;">
                متأسفانه پس از بررسی، درخواست ثبت‌نام بیزینس شما <strong style="color: #ef4444;">رد</strong> شد.
              </p>
              <p style="font-size: 16px; line-height: 1.8;">
                در صورت داشتن سوال یا نیاز به اطلاعات بیشتر، لطفاً با پشتیبانی تماس بگیرید.
              </p>
              <p style="color: #666; font-size: 14px;">با تشکر،<br>تیم پشتیبانی</p>
            </div>
          `,
        };
      case "campaign":
        return {
          subject: "❌ کمپین شما رد شد",
          html: `
            <div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <h1 style="color: #ef4444; text-align: center;">کمپین رد شد</h1>
              <p style="font-size: 16px; line-height: 1.8;">
                متأسفانه کمپین شما توسط تیم ما <strong style="color: #ef4444;">رد</strong> شد.
              </p>
              <p style="font-size: 16px; line-height: 1.8;">
                می‌توانید کمپین خود را ویرایش کرده و مجدداً برای بررسی ارسال کنید.
              </p>
              <p style="color: #666; font-size: 14px;">با تشکر،<br>تیم پشتیبانی</p>
            </div>
          `,
        };
      default:
        return {
          subject: "درخواست شما رد شد",
          html: `<p>متأسفانه درخواست شما رد شد.</p>`,
        };
    }
  }
};

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, type, entityType, userName }: EmailNotificationRequest = await req.json();

    console.log(`Sending ${type} email for ${entityType} to ${email}`);

    if (!email) {
      console.error("No email provided");
      return new Response(
        JSON.stringify({ error: "Email is required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    const { subject, html } = getEmailContent(type, entityType, userName);

    const emailResponse = await resend.emails.send({
      from: "Lovable <onboarding@resend.dev>",
      to: [email],
      subject,
      html,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(JSON.stringify(emailResponse), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-email-notification function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
