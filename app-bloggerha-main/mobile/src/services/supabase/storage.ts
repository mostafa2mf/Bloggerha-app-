// Storage service for file uploads

import { supabase } from './client';
import * as FileSystem from 'expo-file-system';

export type StorageBucket = 'avatars' | 'campaign-media' | 'message-attachments' | 'registration-media' | 'review-media';

interface UploadResult {
  path: string | null;
  url: string | null;
  error: Error | null;
}

/**
 * Upload a file to Supabase Storage
 */
export const uploadFile = async (
  bucket: StorageBucket,
  filePath: string,
  userId: string,
  fileName?: string
): Promise<UploadResult> => {
  try {
    // Read file as base64
    const fileInfo = await FileSystem.getInfoAsync(filePath);
    if (!fileInfo.exists) {
      return { path: null, url: null, error: new Error('File not found') };
    }

    const base64 = await FileSystem.readAsStringAsync(filePath, {
      encoding: 'base64',
    });

    // Determine file extension and content type
    const ext = filePath.split('.').pop()?.toLowerCase() || 'jpg';
    const contentType = getContentType(ext);
    
    // Generate unique filename
    const timestamp = Date.now();
    const uniqueFileName = fileName || `${timestamp}.${ext}`;
    const storagePath = `${userId}/${uniqueFileName}`;

    // Convert base64 to ArrayBuffer
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    // Upload to Supabase
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(storagePath, bytes.buffer, {
        contentType,
        upsert: true,
      });

    if (error) {
      console.error('Upload error:', error);
      return { path: null, url: null, error: new Error(error.message) };
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);

    return {
      path: data.path,
      url: urlData.publicUrl,
      error: null,
    };
  } catch (err) {
    console.error('uploadFile error:', err);
    return {
      path: null,
      url: null,
      error: err instanceof Error ? err : new Error('Upload failed'),
    };
  }
};

/**
 * Delete a file from Supabase Storage
 */
export const deleteFile = async (
  bucket: StorageBucket,
  path: string
): Promise<{ error: Error | null }> => {
  try {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path]);

    if (error) {
      return { error: new Error(error.message) };
    }

    return { error: null };
  } catch (err) {
    return {
      error: err instanceof Error ? err : new Error('Delete failed'),
    };
  }
};

/**
 * Get public URL for a file
 */
export const getFileUrl = (bucket: StorageBucket, path: string): string => {
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
};

/**
 * Get content type from file extension
 */
const getContentType = (ext: string): string => {
  const contentTypes: Record<string, string> = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    gif: 'image/gif',
    webp: 'image/webp',
    heic: 'image/heic',
    heif: 'image/heif',
    mp4: 'video/mp4',
    mov: 'video/quicktime',
    pdf: 'application/pdf',
  };
  return contentTypes[ext] || 'application/octet-stream';
};
