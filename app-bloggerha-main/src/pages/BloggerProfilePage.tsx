import { useState, useEffect } from "react";
import { User, Instagram, Users, MapPin, Edit2, Upload, Check, Camera, Heart, X, Loader2 } from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import DashboardBackground from "@/components/DashboardBackground";
import FloatingChat from "@/components/FloatingChat";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Helmet } from "react-helmet-async";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { bloggerProfileSchema, PROFILE_LIMITS, validateForm } from "@/lib/validations";
import { useTranslation } from "react-i18next";

const BloggerProfilePage = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [profileImages, setProfileImages] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [profileData, setProfileData] = useState({
    name: "",
    instagram: "",
    followers: "",
    category: "",
    city: "",
    age: "",
    email: "",
    phone: "",
    bio: "",
  });

  const isPersian = i18n.language === "fa";

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    try {
      const { data: bloggerProfile } = await supabase.from('blogger_profiles').select('*').eq('user_id', user.id).single();
      const { data: baseProfile } = await supabase.from('profiles').select('*').eq('user_id', user.id).single();
      if (bloggerProfile) {
        setProfileData({
          name: baseProfile?.full_name || "",
          instagram: bloggerProfile.instagram_url || "",
          followers: bloggerProfile.followers_count?.toString() || "",
          category: bloggerProfile.category || "",
          city: "",
          age: bloggerProfile.age?.toString() || "",
          email: baseProfile?.email || "",
          phone: baseProfile?.phone || "",
          bio: bloggerProfile.bio || "",
        });
        setProfileImages(bloggerProfile.images || []);
      }
    } catch (error: any) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const isProfileActive = profileImages.length >= 5;

  const handleInputChange = (field: string, value: string) => {
    setProfileData({ ...profileData, [field]: value });
    if (errors[field]) setErrors({ ...errors, [field]: "" });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !user || profileImages.length >= 5) return;
    setUploading(true);
    const remainingSlots = 5 - profileImages.length;
    const filesToUpload = Array.from(files).slice(0, remainingSlots);
    try {
      const uploadedUrls: string[] = [];
      for (const file of filesToUpload) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from('profile-images').upload(fileName, file);
        if (uploadError) throw uploadError;
        const { data: { publicUrl } } = supabase.storage.from('profile-images').getPublicUrl(fileName);
        uploadedUrls.push(publicUrl);
      }
      const newImages = [...profileImages, ...uploadedUrls];
      setProfileImages(newImages);
      await supabase.from('blogger_profiles').update({ images: newImages }).eq('user_id', user.id);
      toast({ title: t("upload_success"), description: t("upload_files_count", { count: uploadedUrls.length }) });
    } catch (error: any) {
      toast({ title: t("upload_error"), description: error.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = async (imageUrl: string) => {
    if (!user) return;
    try {
      const path = imageUrl.split('profile-images/')[1];
      if (path) await supabase.storage.from('profile-images').remove([path]);
      const newImages = profileImages.filter(img => img !== imageUrl);
      setProfileImages(newImages);
      await supabase.from('blogger_profiles').update({ images: newImages }).eq('user_id', user.id);
      toast({ title: t("delete_success") });
    } catch (error: any) {
      toast({ title: t("error"), description: error.message, variant: "destructive" });
    }
  };

  const handleSave = async () => {
    if (!user) return;
    const result = validateForm(bloggerProfileSchema, profileData);
    if (!result.success) {
      toast({ title: t("validation_error"), description: (result as { success: false; error: string }).error, variant: "destructive" });
      return;
    }
    try {
      await supabase.from('blogger_profiles').update({ instagram_url: profileData.instagram, followers_count: parseInt(profileData.followers.replace(/\D/g, '')) || 0, category: profileData.category, age: parseInt(profileData.age) || null, bio: profileData.bio }).eq('user_id', user.id);
      await supabase.from('profiles').update({ full_name: profileData.name, phone: profileData.phone }).eq('user_id', user.id);
      setIsEditing(false);
      setErrors({});
      toast({ title: t("update_success") });
    } catch (error: any) {
      toast({ title: t("error"), description: error.message, variant: "destructive" });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{t("box_profile_title")} | {t("blogger_panel")}</title>
        <meta name="description" content={t("box_blogger_profile_desc")} />
      </Helmet>
      <div className="min-h-screen bg-background relative">
        <DashboardBackground />
        <DashboardHeader title={t("box_profile_title")} showBack />
        <main className="container mx-auto px-4 py-8 max-w-4xl relative z-10">
          <div className="mb-8 text-center">
            <Badge className={isProfileActive ? "bg-green-500/20 text-green-500 text-lg px-4 py-2" : "bg-yellow-500/20 text-yellow-500 text-lg px-4 py-2"}>
              {isProfileActive ? t("profile_active") : t("profile_inactive_needed", { count: 5 - profileImages.length })}
            </Badge>
          </div>
          <Card className="bg-card/50 backdrop-blur-xl border-primary/20 p-8 mb-8">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="relative">
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg shadow-primary/30"><User className="w-16 h-16 text-primary-foreground" /></div>
                <div className="absolute -bottom-2 -right-2 bg-primary rounded-full p-2"><Camera className="w-4 h-4 text-primary-foreground" /></div>
              </div>
              <div className="flex-grow text-center md:text-right">
                <h2 className="text-2xl font-bold text-foreground mb-2">{profileData.name || t("fullname")}</h2>
                <p className="text-primary text-lg mb-4">{profileData.instagram || "@username"}</p>
                <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                  <div className="flex items-center gap-2 text-muted-foreground"><Users className="w-4 h-4 text-primary" /><span>{profileData.followers || "0"} {t("followers")}</span></div>
                  <div className="flex items-center gap-2 text-muted-foreground"><Heart className="w-4 h-4 text-primary" /><span>{profileData.category || t("category_label")}</span></div>
                  <div className="flex items-center gap-2 text-muted-foreground"><MapPin className="w-4 h-4 text-primary" /><span>{profileData.city || t("select_city")}</span></div>
                </div>
              </div>
              <Button variant="outline" onClick={() => setIsEditing(!isEditing)} className="border-primary/30 text-primary hover:bg-primary/10"><Edit2 className="w-4 h-4 ml-2" />{isEditing ? t("cancel") : t("edit")}</Button>
            </div>
          </Card>
          <Card className="bg-card/50 backdrop-blur-xl border-primary/20 p-6 mb-8">
            <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2"><Camera className="w-5 h-5 text-primary" />{t("portfolio_items")}</h3>
            <div className="grid grid-cols-5 gap-4">
              {[0, 1, 2, 3, 4].map((index) => (
                <div key={index} className="aspect-square relative">
                  {profileImages[index] ? (
                    <div className="relative w-full h-full">
                      <img src={profileImages[index]} alt={`Portfolio ${index + 1}`} className="w-full h-full object-cover rounded-xl border-2 border-primary/30" />
                      <button onClick={() => handleRemoveImage(profileImages[index])} className="absolute -top-2 -right-2 w-6 h-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center hover:bg-destructive/80 transition-colors"><X className="w-4 h-4" /></button>
                    </div>
                  ) : (
                    <label className="w-full h-full bg-card/50 rounded-xl border-2 border-dashed border-primary/30 flex flex-col items-center justify-center cursor-pointer hover:border-primary/60 hover:bg-primary/5 transition-all">
                      {uploading ? (<Loader2 className="w-6 h-6 text-primary animate-spin" />) : (<><Upload className="w-6 h-6 text-primary/50 mb-1" /><span className="text-xs text-muted-foreground">{index + 1}</span></>)}
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                    </label>
                  )}
                </div>
              ))}
            </div>
          </Card>
          <Card className="bg-card/50 backdrop-blur-xl border-primary/20 p-6">
            <h3 className="text-lg font-bold text-foreground mb-6 flex items-center gap-2"><User className="w-5 h-5 text-primary" />{t("personal_info")}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2"><Label className="text-muted-foreground">{t("full_name_label")}</Label>{isEditing ? (<><Input value={profileData.name} onChange={(e) => handleInputChange("name", e.target.value)} maxLength={PROFILE_LIMITS.blogger.nameMax} className={`bg-card/50 border-primary/30 focus:border-primary ${errors.name ? "border-destructive" : ""}`} />{errors.name && <p className="text-xs text-destructive">{errors.name}</p>}</>) : (<p className="text-foreground py-2">{profileData.name || "-"}</p>)}</div>
              <div className="space-y-2"><Label className="text-muted-foreground">{t("age_label")}</Label>{isEditing ? (<><Input value={profileData.age} onChange={(e) => handleInputChange("age", e.target.value.replace(/\D/g, ""))} className={`bg-card/50 border-primary/30 focus:border-primary ${errors.age ? "border-destructive" : ""}`} placeholder="۱۸-۱۰۰" />{errors.age && <p className="text-xs text-destructive">{errors.age}</p>}</>) : (<p className="text-foreground py-2">{profileData.age ? t("years_old", { count: profileData.age }) : "-"}</p>)}</div>
              <div className="space-y-2"><Label className="text-muted-foreground">{t("instagram_url_label")}</Label>{isEditing ? (<><Input value={profileData.instagram} onChange={(e) => handleInputChange("instagram", e.target.value)} maxLength={PROFILE_LIMITS.blogger.instagramMax} className={`bg-card/50 border-primary/30 focus:border-primary ${errors.instagram ? "border-destructive" : ""}`} dir="ltr" /><p className="text-xs text-muted-foreground text-left">{profileData.instagram.length}/{PROFILE_LIMITS.blogger.instagramMax}</p></>) : (<p className="text-foreground py-2 flex items-center gap-2"><Instagram className="w-4 h-4 text-primary" />{profileData.instagram || "-"}</p>)}</div>
              <div className="space-y-2"><Label className="text-muted-foreground">{t("followers_count_label")}</Label>{isEditing ? (<><Input value={profileData.followers} onChange={(e) => handleInputChange("followers", e.target.value.replace(/\D/g, ""))} className={`bg-card/50 border-primary/30 focus:border-primary ${errors.followers ? "border-destructive" : ""}`} placeholder={t("type_message")} />{errors.followers && <p className="text-xs text-destructive">{errors.followers}</p>}</>) : (<p className="text-foreground py-2">{profileData.followers || "-"}</p>)}</div>
              <div className="space-y-2"><Label className="text-muted-foreground">{t("category_label")}</Label>{isEditing ? (<><Input value={profileData.category} onChange={(e) => handleInputChange("category", e.target.value)} maxLength={PROFILE_LIMITS.blogger.categoryMax} className={`bg-card/50 border-primary/30 focus:border-primary ${errors.category ? "border-destructive" : ""}`} /><p className="text-xs text-muted-foreground text-left">{profileData.category.length}/{PROFILE_LIMITS.blogger.categoryMax}</p></>) : (<p className="text-foreground py-2">{profileData.category || "-"}</p>)}</div>
              <div className="space-y-2"><Label className="text-muted-foreground">{t("email")}</Label><p className="text-foreground py-2">{profileData.email || "-"}</p></div>
              <div className="space-y-2"><Label className="text-muted-foreground">{t("phone")}</Label>{isEditing ? (<><Input value={profileData.phone} onChange={(e) => handleInputChange("phone", e.target.value.replace(/\D/g, ""))} maxLength={PROFILE_LIMITS.blogger.phoneMax} className={`bg-card/50 border-primary/30 focus:border-primary ${errors.phone ? "border-destructive" : ""}`} placeholder="۰۹۱۲۳۴۵۶۷۸۹" />{errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}</>) : (<p className="text-foreground py-2">{profileData.phone || "-"}</p>)}</div>
            </div>
            {isEditing && (<div className="mt-6 flex justify-end"><Button onClick={handleSave} className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground hover:from-primary/90 hover:to-primary/70"><Check className="w-4 h-4 ml-2" />{t("save_changes")}</Button></div>)}
          </Card>
        </main>
        <FloatingChat />
      </div>
    </>
  );
};

export default BloggerProfilePage;