/**
 * Admin API Functions
 * Centralized functions for admin operations
 */

import { supabase } from "@/integrations/supabase/client";

// =====================================================
// REGISTRATION REQUESTS
// =====================================================

export const approveRegistrationRequest = async (requestId: string, userId: string, role: "blogger" | "business") => {
  try {
    // Update profile status to approved
    const { error: profileError } = await supabase
      .from("profiles")
      .update({ status: "approved" })
      .eq("user_id", userId);

    if (profileError) throw profileError;

    // Update registration request status
    const { error: requestError } = await supabase
      .from("registration_requests")
      .update({ status: "approved" })
      .eq("id", requestId);

    if (requestError) throw requestError;

    // Create appropriate profile (blogger or business)
    if (role === "blogger") {
      const { data: request } = await supabase
        .from("registration_requests")
        .select("*")
        .eq("id", requestId)
        .single();

      if (request) {
        await supabase.from("blogger_profiles").insert({
          user_id: userId,
          first_name: request.first_name,
          last_name: request.last_name,
          instagram_link: request.instagram_link,
          followers_range: request.followers_range,
          is_active: true,
          is_verified: false,
        });
      }
    } else if (role === "business") {
      const { data: request } = await supabase
        .from("registration_requests")
        .select("*")
        .eq("id", requestId)
        .single();

      if (request) {
        await supabase.from("business_profiles").insert({
          user_id: userId,
          first_name: request.first_name,
          last_name: request.last_name,
          business_name: request.business_name,
          business_address: request.business_address,
          instagram_link: request.instagram_link,
          is_active: true,
          is_verified: false,
        });
      }
    }

    return { success: true, error: null };
  } catch (error) {
    console.error("Error approving registration:", error);
    return { success: false, error };
  }
};

export const rejectRegistrationRequest = async (requestId: string, userId: string, adminNote?: string) => {
  try {
    // Update profile status to rejected
    const { error: profileError } = await supabase
      .from("profiles")
      .update({ status: "rejected" })
      .eq("user_id", userId);

    if (profileError) throw profileError;

    // Update registration request status
    const { error: requestError } = await supabase
      .from("registration_requests")
      .update({ 
        status: "rejected",
        admin_note: adminNote || null
      })
      .eq("id", requestId);

    if (requestError) throw requestError;

    return { success: true, error: null };
  } catch (error) {
    console.error("Error rejecting registration:", error);
    return { success: false, error };
  }
};

// =====================================================
// USER MANAGEMENT
// =====================================================

export const blockUser = async (userId: string) => {
  try {
    const { error } = await supabase
      .from("profiles")
      .update({ status: "blocked" })
      .eq("user_id", userId);

    if (error) throw error;
    return { success: true, error: null };
  } catch (error) {
    console.error("Error blocking user:", error);
    return { success: false, error };
  }
};

export const unblockUser = async (userId: string) => {
  try {
    const { error } = await supabase
      .from("profiles")
      .update({ status: "approved" })
      .eq("user_id", userId);

    if (error) throw error;
    return { success: true, error: null };
  } catch (error) {
    console.error("Error unblocking user:", error);
    return { success: false, error };
  }
};

export const verifyBlogger = async (bloggerId: string) => {
  try {
    const { error } = await supabase
      .from("blogger_profiles")
      .update({ is_verified: true })
      .eq("id", bloggerId);

    if (error) throw error;
    return { success: true, error: null };
  } catch (error) {
    console.error("Error verifying blogger:", error);
    return { success: false, error };
  }
};

export const verifyBusiness = async (businessId: string) => {
  try {
    const { error } = await supabase
      .from("business_profiles")
      .update({ is_verified: true })
      .eq("id", businessId);

    if (error) throw error;
    return { success: true, error: null };
  } catch (error) {
    console.error("Error verifying business:", error);
    return { success: false, error };
  }
};

// =====================================================
// CAMPAIGN MODERATION
// =====================================================

export const approveCampaign = async (campaignId: string) => {
  try {
    const { error } = await supabase
      .from("campaigns")
      .update({ status: "active" })
      .eq("id", campaignId);

    if (error) throw error;
    return { success: true, error: null };
  } catch (error) {
    console.error("Error approving campaign:", error);
    return { success: false, error };
  }
};

export const rejectCampaign = async (campaignId: string, adminNote?: string) => {
  try {
    const { error } = await supabase
      .from("campaigns")
      .update({ 
        status: "rejected",
        admin_note: adminNote || null
      })
      .eq("id", campaignId);

    if (error) throw error;
    return { success: true, error: null };
  } catch (error) {
    console.error("Error rejecting campaign:", error);
    return { success: false, error };
  }
};

// =====================================================
// REVIEW SUBMISSIONS
// =====================================================

export const approveReviewSubmission = async (reviewId: string) => {
  try {
    const { error } = await supabase
      .from("review_submissions")
      .update({ status: "approved" })
      .eq("id", reviewId);

    if (error) throw error;
    return { success: true, error: null };
  } catch (error) {
    console.error("Error approving review:", error);
    return { success: false, error };
  }
};

export const rejectReviewSubmission = async (reviewId: string, adminNote?: string) => {
  try {
    const { error } = await supabase
      .from("review_submissions")
      .update({ 
        status: "rejected",
        admin_note: adminNote || null
      })
      .eq("id", reviewId);

    if (error) throw error;
    return { success: true, error: null };
  } catch (error) {
    console.error("Error rejecting review:", error);
    return { success: false, error };
  }
};

// =====================================================
// REPORTS
// =====================================================

export const resolveReport = async (reportId: string, adminNote?: string) => {
  try {
    const { error } = await supabase
      .from("reports")
      .update({ 
        status: "resolved",
        admin_note: adminNote || null,
        resolved_at: new Date().toISOString()
      })
      .eq("id", reportId);

    if (error) throw error;
    return { success: true, error: null };
  } catch (error) {
    console.error("Error resolving report:", error);
    return { success: false, error };
  }
};

export const dismissReport = async (reportId: string, adminNote?: string) => {
  try {
    const { error } = await supabase
      .from("reports")
      .update({ 
        status: "dismissed",
        admin_note: adminNote || null,
        resolved_at: new Date().toISOString()
      })
      .eq("id", reportId);

    if (error) throw error;
    return { success: true, error: null };
  } catch (error) {
    console.error("Error dismissing report:", error);
    return { success: false, error };
  }
};

// =====================================================
// NOTIFICATIONS
// =====================================================

export const broadcastNotification = async (
  recipientRole: "all" | "blogger" | "business",
  title: string,
  body: string,
  actionUrl?: string
) => {
  try {
    const { error } = await supabase
      .from("notifications")
      .insert({
        recipient_role: recipientRole,
        type: "broadcast",
        title,
        body,
        action_url: actionUrl || null,
      });

    if (error) throw error;
    return { success: true, error: null };
  } catch (error) {
    console.error("Error broadcasting notification:", error);
    return { success: false, error };
  }
};
