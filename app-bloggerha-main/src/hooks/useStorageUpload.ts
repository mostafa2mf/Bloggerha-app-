import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface UseStorageUploadOptions {
  bucket: string;
  maxFiles?: number;
  onSuccess?: (urls: string[]) => void;
}

export const useStorageUpload = ({ bucket, maxFiles = 5, onSuccess }: UseStorageUploadOptions) => {
  const [uploading, setUploading] = useState(false);
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([]);

  const uploadFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const remainingSlots = maxFiles - uploadedUrls.length;
    
    if (remainingSlots <= 0) {
      toast({
        title: "حداکثر تعداد فایل",
        description: `شما نمی‌توانید بیش از ${maxFiles} فایل آپلود کنید`,
        variant: "destructive",
      });
      return [];
    }

    const filesToUpload = fileArray.slice(0, remainingSlots);
    setUploading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error("User not authenticated");
      }

      const urls: string[] = [];

      for (const file of filesToUpload) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from(bucket)
          .upload(fileName, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from(bucket)
          .getPublicUrl(fileName);

        urls.push(publicUrl);
      }

      const newUrls = [...uploadedUrls, ...urls];
      setUploadedUrls(newUrls);
      onSuccess?.(newUrls);

      toast({
        title: "آپلود موفق",
        description: `${urls.length} فایل با موفقیت آپلود شد`,
      });

      return urls;
    } catch (error: any) {
      toast({
        title: "خطا در آپلود",
        description: error.message,
        variant: "destructive",
      });
      return [];
    } finally {
      setUploading(false);
    }
  };

  const removeFile = async (url: string) => {
    try {
      const path = url.split(`${bucket}/`)[1];
      if (path) {
        await supabase.storage.from(bucket).remove([path]);
      }
      setUploadedUrls(prev => prev.filter(u => u !== url));
    } catch (error: any) {
      toast({
        title: "خطا در حذف",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const setInitialUrls = (urls: string[]) => {
    setUploadedUrls(urls);
  };

  return {
    uploading,
    uploadedUrls,
    uploadFiles,
    removeFile,
    setInitialUrls,
  };
};
