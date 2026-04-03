import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface PendingCounts {
  pendingBloggers: number;
  pendingBusinesses: number;
  pendingCampaigns: number;
  pendingReviews: number;
  unreadMessages: number;
}

export function useAdminPendingCounts() {
  const [counts, setCounts] = useState<PendingCounts>({
    pendingBloggers: 0,
    pendingBusinesses: 0,
    pendingCampaigns: 0,
    pendingReviews: 0,
    unreadMessages: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchCounts = async () => {
    try {
      // Fetch pending bloggers (is_active = false)
      const { count: bloggersCount } = await supabase
        .from("blogger_profiles")
        .select("*", { count: "exact", head: true })
        .eq("is_active", false);

      // Fetch pending businesses (is_active = false)
      const { count: businessesCount } = await supabase
        .from("business_profiles")
        .select("*", { count: "exact", head: true })
        .eq("is_active", false);

      // Fetch pending campaigns
      const { count: campaignsCount } = await supabase
        .from("campaigns")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending");

      // Fetch pending reviews
      const { count: reviewsCount } = await supabase
        .from("reviews")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending");

      // Fetch unread messages (support chat)
      const { count: messagesCount } = await supabase
        .from("messages")
        .select("*", { count: "exact", head: true })
        .eq("is_read", false)
        .eq("subject", "support_chat");

      setCounts({
        pendingBloggers: bloggersCount || 0,
        pendingBusinesses: businessesCount || 0,
        pendingCampaigns: campaignsCount || 0,
        pendingReviews: reviewsCount || 0,
        unreadMessages: messagesCount || 0,
      });
    } catch (error) {
      console.error("Error fetching pending counts:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCounts();

    // Set up realtime subscriptions
    const bloggersChannel = supabase
      .channel("bloggers-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "blogger_profiles" },
        () => fetchCounts()
      )
      .subscribe();

    const businessesChannel = supabase
      .channel("businesses-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "business_profiles" },
        () => fetchCounts()
      )
      .subscribe();

    const campaignsChannel = supabase
      .channel("campaigns-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "campaigns" },
        () => fetchCounts()
      )
      .subscribe();

    const reviewsChannel = supabase
      .channel("reviews-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "reviews" },
        () => fetchCounts()
      )
      .subscribe();

    const messagesChannel = supabase
      .channel("messages-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "messages" },
        () => fetchCounts()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(bloggersChannel);
      supabase.removeChannel(businessesChannel);
      supabase.removeChannel(campaignsChannel);
      supabase.removeChannel(reviewsChannel);
      supabase.removeChannel(messagesChannel);
    };
  }, []);

  return { counts, loading, refetch: fetchCounts };
}
