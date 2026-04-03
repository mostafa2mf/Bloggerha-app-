import { useState, useEffect } from "react";
import { Award, Star, Users, Instagram, Eye, ArrowLeft } from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";

interface BloggerProfile {
  id: string;
  user_id: string;
  bio: string | null;
  category: string | null;
  followers_count: number | null;
  instagram_url: string | null;
  is_active: boolean | null;
  profile?: {
    full_name: string | null;
    email: string;
    avatar_url: string | null;
  };
  reviews_count?: number;
  avg_rating?: number;
}

const AdminTopBloggersPage = () => {
  const [bloggers, setBloggers] = useState<BloggerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBlogger, setSelectedBlogger] = useState<BloggerProfile | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    fetchTopBloggers();
  }, []);

  const fetchTopBloggers = async () => {
    try {
      // Fetch active bloggers with their profiles
      const { data: bloggersData, error: bloggersError } = await supabase
        .from("blogger_profiles")
        .select("*")
        .eq("is_active", true)
        .order("followers_count", { ascending: false });

      if (bloggersError) throw bloggersError;

      // Fetch profiles for each blogger
      const enrichedBloggers = await Promise.all(
        (bloggersData || []).map(async (blogger) => {
          const { data: profileData } = await supabase
            .from("profiles")
            .select("full_name, email, avatar_url")
            .eq("user_id", blogger.user_id)
            .single();

          // Count reviews and average rating
          const { data: reviewsData } = await supabase
            .from("reviews")
            .select("rating")
            .eq("blogger_id", blogger.user_id)
            .eq("status", "approved");

          const reviews = reviewsData || [];
          const avgRating = reviews.length > 0
            ? reviews.reduce((acc, r) => acc + (r.rating || 0), 0) / reviews.length
            : 0;

          return {
            ...blogger,
            profile: profileData,
            reviews_count: reviews.length,
            avg_rating: avgRating,
          };
        })
      );

      // Sort by rating and reviews
      const sortedBloggers = enrichedBloggers.sort((a, b) => {
        if (b.avg_rating !== a.avg_rating) {
          return b.avg_rating - a.avg_rating;
        }
        return (b.reviews_count || 0) - (a.reviews_count || 0);
      });

      setBloggers(sortedBloggers);
    } catch (error) {
      console.error("Error fetching top bloggers:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatFollowers = (count: number | null) => {
    if (!count) return "0";
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  const BloggerCard = ({ blogger, rank }: { blogger: BloggerProfile; rank: number }) => (
    <div
      onClick={() => { setSelectedBlogger(blogger); setIsDialogOpen(true); }}
      className="p-5 rounded-2xl bg-background/40 border border-primary/20 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/20 transition-all duration-300 cursor-pointer relative"
    >
      {/* Rank Badge */}
      <div className={`absolute -top-3 -right-3 w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg shadow-lg ${
        rank === 1 ? "bg-yellow-500 text-yellow-900" :
        rank === 2 ? "bg-gray-400 text-gray-900" :
        rank === 3 ? "bg-orange-500 text-orange-900" :
        "bg-primary/20 text-primary"
      }`}>
        {rank}
      </div>

      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-2xl border-2 border-primary overflow-hidden">
          {blogger.profile?.avatar_url ? (
            <img src={blogger.profile.avatar_url} alt="" className="w-full h-full object-cover" />
          ) : (
            <Users className="w-8 h-8 text-primary" />
          )}
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-foreground text-lg">
            {blogger.profile?.full_name || "بدون نام"}
          </h3>
          <p className="text-sm text-primary">{blogger.category || "بدون دسته‌بندی"}</p>
          
          <div className="flex items-center gap-4 mt-2">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
              <span className="text-sm font-medium">{blogger.avg_rating?.toFixed(1) || "0"}</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4 text-primary" />
              <span className="text-sm">{formatFollowers(blogger.followers_count)}</span>
            </div>
            <div className="flex items-center gap-1">
              <Award className="w-4 h-4 text-chart-1" />
              <span className="text-sm">{blogger.reviews_count} ریویو</span>
            </div>
          </div>
        </div>
        <Eye className="w-5 h-5 text-primary/50" />
      </div>
    </div>
  );

  return (
    <>
      <Helmet>
        <title>برترین بلاگرها | داشبورد ادمین</title>
      </Helmet>
      <div className="min-h-screen bg-background">
        <DashboardHeader title="برترین بلاگرها" showBack />
        
        <main className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center">
              <Award className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-foreground">بلاگرهای برتر پلتفرم</h2>
            <p className="text-muted-foreground mt-2">بر اساس امتیاز و تعداد ریویوهای تایید شده</p>
          </div>

          {/* Bloggers List */}
          {loading ? (
            <div className="space-y-4 max-w-3xl mx-auto">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-28 rounded-2xl" />
              ))}
            </div>
          ) : bloggers.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">هنوز بلاگری وجود ندارد</p>
            </div>
          ) : (
            <div className="space-y-4 max-w-3xl mx-auto">
              {bloggers.map((blogger, index) => (
                <BloggerCard key={blogger.id} blogger={blogger} rank={index + 1} />
              ))}
            </div>
          )}
        </main>

        {/* Blogger Detail Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-lg bg-background/95 backdrop-blur-xl border-primary/30">
            {selectedBlogger && (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center border-2 border-primary overflow-hidden">
                      {selectedBlogger.profile?.avatar_url ? (
                        <img src={selectedBlogger.profile.avatar_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <Users className="w-7 h-7 text-primary" />
                      )}
                    </div>
                    <div>
                      <span className="text-xl text-foreground">{selectedBlogger.profile?.full_name || "بدون نام"}</span>
                      <p className="text-sm text-primary mt-1">{selectedBlogger.category}</p>
                    </div>
                  </DialogTitle>
                </DialogHeader>

                <div className="space-y-4 mt-4">
                  {selectedBlogger.bio && (
                    <p className="text-muted-foreground">{selectedBlogger.bio}</p>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/30 text-center">
                      <Star className="w-6 h-6 mx-auto text-yellow-500 fill-yellow-500 mb-2" />
                      <p className="text-2xl font-bold text-yellow-500">{selectedBlogger.avg_rating?.toFixed(1) || "0"}</p>
                      <p className="text-sm text-muted-foreground">امتیاز</p>
                    </div>
                    <div className="p-4 rounded-xl bg-chart-1/10 border border-chart-1/30 text-center">
                      <Award className="w-6 h-6 mx-auto text-chart-1 mb-2" />
                      <p className="text-2xl font-bold text-chart-1">{selectedBlogger.reviews_count}</p>
                      <p className="text-sm text-muted-foreground">ریویو</p>
                    </div>
                    <div className="p-4 rounded-xl bg-primary/10 border border-primary/30 text-center">
                      <Users className="w-6 h-6 mx-auto text-primary mb-2" />
                      <p className="text-2xl font-bold text-primary">{formatFollowers(selectedBlogger.followers_count)}</p>
                      <p className="text-sm text-muted-foreground">فالوئر</p>
                    </div>
                    <div className="p-4 rounded-xl bg-pink-500/10 border border-pink-500/30 text-center">
                      <Instagram className="w-6 h-6 mx-auto text-pink-500 mb-2" />
                      <p className="text-sm font-bold text-pink-500 truncate">{selectedBlogger.instagram_url || "—"}</p>
                      <p className="text-sm text-muted-foreground">اینستاگرام</p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
};

export default AdminTopBloggersPage;