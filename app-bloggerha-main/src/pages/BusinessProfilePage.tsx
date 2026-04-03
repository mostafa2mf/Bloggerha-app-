import { useState, useEffect } from "react";
import { Building2, MapPin, Globe, Instagram, Upload, Save, Loader2, CheckCircle, Clock, AlertCircle, X, ShieldCheck } from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import DashboardBackground from "@/components/DashboardBackground";
import AuthRequired from "@/components/AuthRequired";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";

const BusinessProfilePage = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [profile, setProfile] = useState({
    businessName: "",
    businessType: "",
    city: "",
    address: "",
    website: "",
    instagram: "",
    description: "",
    isActive: false
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('business_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        setProfile({
          businessName: data.business_name || "",
          businessType: data.business_type || "",
          city: data.city || "",
          address: data.address || "",
          website: data.website || "",
          instagram: data.instagram_url || "",
          description: data.description || "",
          isActive: data.is_active || false
        });
        setImages(data.images || []);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error(t("error_sending_invitation"));
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setProfile({ ...profile, [field]: value });
    if (errors[field]) setErrors({ ...errors, [field]: "" });
  };

  const handleSave = async () => {
    if (!user) return;
    setUpdating(true);

    if (!profile.businessName) {
      toast.error(t("name_min_error"));
      setUpdating(false);
      return;
    }

    try {
      const { error } = await supabase
        .from('business_profiles')
        .upsert({
          user_id: user.id,
          business_name: profile.businessName,
          business_type: profile.businessType,
          city: profile.city,
          address: profile.address,
          website: profile.website,
          instagram_url: profile.instagram,
          description: profile.description,
          updated_at: new Date().toISOString()
        });

      if (error) throw error;
      toast.success(t("update_success"));
      fetchProfile();
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(t("update_error"));
    } finally {
      setUpdating(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !user || images.length >= 5) return;

    setUploading(true);
    const file = files[0];
    const fileExt = file.name.split('.').pop();
    const fileName = `${user.id}/${Date.now()}.${fileExt}`;

    try {
      const { error: uploadError } = await supabase.storage
        .from('profile-images')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('profile-images')
        .getPublicUrl(fileName);

      const newImages = [...images, publicUrl];
      setImages(newImages);

      await supabase
        .from('business_profiles')
        .update({ images: newImages })
        .eq('user_id', user.id);

      toast.success(t("update_success"));
    } catch (error) {
      console.error('Image upload error:', error);
      toast.error(t("upload_error"));
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = async (url: string) => {
    const newImages = images.filter(img => img !== url);
    setImages(newImages);
    try {
      await supabase
        .from('business_profiles')
        .update({ images: newImages })
        .eq('user_id', user.id);
      toast.success(t("update_success"));
    } catch (error) {
      console.error('Remove image error:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <AuthRequired title={t("box_profile_title")} description={t("box_profile_desc")} />;
  }

  return (
    <>
      <Helmet>
        <title>{t("box_profile_title")} | {t("business_dashboard_label")}</title>
      </Helmet>
      <div className="min-h-screen bg-background relative">
        <DashboardBackground />
        <DashboardHeader title={t("box_profile_title")} showBack />

        <main className="container mx-auto px-4 py-8 max-w-4xl relative z-10">
          <div className="grid grid-cols-1 gap-8">
            {/* Status Card */}
            <Card className="p-6 bg-black/40 border-primary/20 backdrop-blur-md">
              <h2 className="text-xl font-bold flex items-center gap-2 mb-6">
                <ShieldCheck className="w-5 h-5 text-primary" />
                {t("profile_approval")}
              </h2>

              <div className="flex items-center justify-between p-4 rounded-xl bg-background/50 border border-border">
                <div className="flex items-center gap-4">
                  {profile.isActive ? (
                    <CheckCircle className="w-8 h-8 text-emerald-500" />
                  ) : (
                    <Clock className="w-8 h-8 text-amber-500" />
                  )}
                  <div>
                    <p className="font-bold text-lg">
                      {profile.isActive
                        ? t("approved_active")
                        : t("pending_review")}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {profile.isActive
                        ? t("approved_active")
                        : t("pending_review")}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Images Card */}
            <Card className="p-6 bg-black/40 border-primary/20 backdrop-blur-md">
              <h2 className="text-xl font-bold text-primary mb-6 flex items-center gap-2">
                <Upload className="w-5 h-5" />
                {t("upload_logo")}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                {images.map((img, i) => (
                  <div key={i} className="aspect-square rounded-2xl relative group">
                    <img src={img} className="w-full h-full object-cover rounded-2xl border-2 border-primary/30" alt="" />
                    <button onClick={() => handleRemoveImage(img)} className="absolute -top-2 -right-2 w-6 h-6 bg-destructive rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <X className="w-4 h-4 text-white" />
                    </button>
                  </div>
                ))}
                {images.length < 5 && (
                  <label className="aspect-square rounded-2xl border-2 border-dashed border-primary/30 flex items-center justify-center cursor-pointer hover:border-primary transition-all bg-background/20 group">
                    {uploading ? <Loader2 className="w-6 h-6 animate-spin text-primary" /> : <Upload className="w-6 h-6 text-primary/50 group-hover:text-primary" />}
                    <input type="file" onChange={handleImageUpload} className="hidden" />
                  </label>
                )}
              </div>
            </Card>

            {/* Info Card */}
            <Card className="p-6 bg-black/40 border-primary/20 backdrop-blur-md">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-bold text-primary flex items-center gap-2">
                  <Building2 className="w-5 h-5" />
                  {t("business_info")}
                </h2>
                <Button onClick={handleSave} disabled={updating} className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 font-bold rounded-xl gap-2">
                  {updating ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" />{t("save_changes")}</>}
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>{t("business_name")} *</Label>
                  <Input value={profile.businessName} onChange={(e) => handleInputChange("businessName", e.target.value)} className="bg-background/50 border-primary/20 focus:border-primary" />
                </div>
                <div className="space-y-2">
                  <Label>{t("contact_name")}</Label>
                  <Input value={profile.businessType} onChange={(e) => handleInputChange("businessType", e.target.value)} className="bg-background/50 border-primary/20 focus:border-primary" />
                </div>
                <div className="space-y-2">
                  <Label>{t("city")}</Label>
                  <Input value={profile.city} onChange={(e) => handleInputChange("city", e.target.value)} className="bg-background/50 border-primary/20 focus:border-primary" />
                </div>
                <div className="space-y-2">
                  <Label>{t("instagram_id")}</Label>
                  <div className="relative">
                    <Instagram className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input value={profile.instagram} onChange={(e) => handleInputChange("instagram", e.target.value)} className="bg-background/50 border-primary/20 focus:border-primary pl-10" dir="ltr" />
                  </div>
                </div>
                <div className="md:col-span-2 space-y-2">
                  <Label>{t("bio")}</Label>
                  <Textarea value={profile.description} onChange={(e) => handleInputChange("description", e.target.value)} className="bg-background/50 border-primary/20 focus:border-primary min-h-[120px]" />
                </div>
              </div>
            </Card>
          </div>
        </main>
      </div>
    </>
  );
};

export default BusinessProfilePage;