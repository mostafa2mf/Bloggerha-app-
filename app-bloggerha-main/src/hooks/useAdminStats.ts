import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface AdminStats {
  pendingBloggers: number;
  pendingBusinesses: number;
  pendingCampaigns: number;
  activeCampaigns: number;
  inactiveCampaigns: number;
  pendingReviews: number;
  activeBloggers: number;
  inactiveBloggers: number;
  totalBusinesses: number;
  bloggerMessages: number;
  businessMessages: number;
  landingMessages: number;
  totalInvitations: number;
  pendingRegistrations: number;
  totalBloggers: number;
  totalCampaigns: number;
  pendingReports: number;
  unreadMessages: number;
}

export const useAdminStats = () => {
  const [stats, setStats] = useState<AdminStats>({
    pendingBloggers: 0,
    pendingBusinesses: 0,
    pendingCampaigns: 0,
    activeCampaigns: 0,
    inactiveCampaigns: 0,
    pendingReviews: 0,
    activeBloggers: 0,
    inactiveBloggers: 0,
    totalBusinesses: 0,
    bloggerMessages: 0,
    businessMessages: 0,
    landingMessages: 0,
    totalInvitations: 0,
    pendingRegistrations: 0,
    totalBloggers: 0,
    totalCampaigns: 0,
    pendingReports: 0,
    unreadMessages: 0,
  });
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchStats = async () => {
    try {
      // Fetch from admin_dashboard_stats view if it exists, otherwise use individual queries
      const { data: viewData, error: viewError } = await supabase
        .from("admin_dashboard_stats")
        .select("*")
        .single();

      if (!viewError && viewData) {
        // Use view data
        setStats({
          totalBloggers: viewData.total_bloggers || 0,
          activeBloggers: viewData.active_bloggers || 0,
          inactiveBloggers: viewData.inactive_bloggers || 0,
          pendingBloggers: viewData.pending_bloggers || 0,
          totalBusinesses: viewData.total_businesses || 0,
          pendingBusinesses: viewData.pending_businesses || 0,
          totalCampaigns: viewData.total_campaigns || 0,
          activeCampaigns: viewData.active_campaigns || 0,
          pendingCampaigns: viewData.pending_campaigns || 0,
          inactiveCampaigns: viewData.total_campaigns - viewData.active_campaigns - viewData.pending_campaigns || 0,
          pendingRegistrations: viewData.pending_registrations || 0,
          pendingReviews: viewData.pending_reviews || 0,
          pendingReports: viewData.pending_reports || 0,
          unreadMessages: viewData.unread_messages || 0,
          totalInvitations: viewData.total_invitations || 0,
          bloggerMessages: 0,
          businessMessages: 0,
          landingMessages: 0,
        });
      } else {
        // Fallback to individual queries
        const [
          bloggersRes,
          businessesRes,
          campaignsRes,
          registrationReqRes,
          reviewsRes,
          reportsRes,
          invitationsRes,
        ] = await Promise.all([
          supabase.from("profiles").select("id, status", { count: "exact" }).eq("role", "blogger"),
          supabase.from("profiles").select("id, status", { count: "exact" }).eq("role", "business"),
          supabase.from("campaigns").select("id, status", { count: "exact" }),
          supabase.from("registration_requests").select("id", { count: "exact" }).eq("status", "pending"),
          supabase.from("review_submissions").select("id", { count: "exact" }).eq("status", "pending"),
          supabase.from("reports").select("id", { count: "exact" }).eq("status", "pending"),
          supabase.from("invitations").select("id", { count: "exact" }),
        ]);

        const bloggers = bloggersRes.data || [];
        const businesses = businessesRes.data || [];
        const campaigns = campaignsRes.data || [];

        setStats({
          totalBloggers: bloggersRes.count || 0,
          pendingBloggers: bloggers.filter((b) => b.status === "pending").length,
          activeBloggers: bloggers.filter((b) => b.status === "approved").length,
          inactiveBloggers: bloggers.filter((b) => b.status !== "approved").length,
          totalBusinesses: businessesRes.count || 0,
          pendingBusinesses: businesses.filter((b) => b.status === "pending").length,
          totalCampaigns: campaignsRes.count || 0,
          activeCampaigns: campaigns.filter((c) => c.status === "active").length,
          pendingCampaigns: campaigns.filter((c) => c.status === "pending").length,
          inactiveCampaigns: campaigns.filter((c) => c.status !== "active" && c.status !== "pending").length,
          pendingRegistrations: registrationReqRes.count || 0,
          pendingReviews: reviewsRes.count || 0,
          pendingReports: reportsRes.count || 0,
          totalInvitations: invitationsRes.count || 0,
          bloggerMessages: 0,
          businessMessages: 0,
          landingMessages: 0,
          unreadMessages: 0,
        });
      }
    } catch (error) {
      console.error("Error fetching admin stats:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();

    // Real-time subscriptions
    const channel = supabase
      .channel("admin-stats")
      .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, () => {
        fetchStats();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "campaigns" }, () => {
        fetchStats();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "registration_requests" }, () => {
        fetchStats();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "review_submissions" }, () => {
        fetchStats();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "reports" }, () => {
        fetchStats();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return { stats, loading, refetch: fetchStats };
};

