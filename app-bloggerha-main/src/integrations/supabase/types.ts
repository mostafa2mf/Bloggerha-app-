export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type AppRole = "blogger" | "business" | "admin";
export type UserStatus = "pending" | "approved" | "rejected" | "blocked";
export type RequestStatus = "pending" | "approved" | "rejected";

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          user_id: string
          role: AppRole
          first_name: string | null
          last_name: string | null
          username: string
          national_id: string
          phone: string
          status: UserStatus
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          role: AppRole
          first_name?: string | null
          last_name?: string | null
          username: string
          national_id: string
          phone: string
          status?: UserStatus
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          role?: AppRole
          first_name?: string | null
          last_name?: string | null
          username?: string
          national_id?: string
          phone?: string
          status?: UserStatus
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      registration_requests: {
        Row: {
          id: string
          user_id: string
          role: "business" | "blogger"
          first_name: string | null
          last_name: string | null
          username: string
          national_id: string
          phone: string
          business_name: string | null
          business_address: string | null
          instagram_link: string | null
          followers_range: string | null
          status: RequestStatus
          admin_note: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          role: "business" | "blogger"
          first_name?: string | null
          last_name?: string | null
          username: string
          national_id: string
          phone: string
          business_name?: string | null
          business_address?: string | null
          instagram_link?: string | null
          followers_range?: string | null
          status?: RequestStatus
          admin_note?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          role?: "business" | "blogger"
          first_name?: string | null
          last_name?: string | null
          username?: string
          national_id?: string
          phone?: string
          business_name?: string | null
          business_address?: string | null
          instagram_link?: string | null
          followers_range?: string | null
          status?: RequestStatus
          admin_note?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      registration_request_photos: {
        Row: {
          id: string
          request_id: string
          user_id: string
          file_path: string
          file_url: string | null
          sort_order: number
          created_at: string
        }
        Insert: {
          id?: string
          request_id: string
          user_id: string
          file_path: string
          file_url?: string | null
          sort_order?: number
          created_at?: string
        }
        Update: {
          id?: string
          request_id?: string
          user_id?: string
          file_path?: string
          file_url?: string | null
          sort_order?: number
          created_at?: string
        }
        Relationships: []
      }
      business_profiles: {
        Row: {
          id: string
          user_id: string
          first_name: string | null
          last_name: string | null
          username: string
          national_id: string
          phone: string
          business_name: string
          business_address: string | null
          instagram_link: string | null
          status: "approved"
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          first_name?: string | null
          last_name?: string | null
          username: string
          national_id: string
          phone: string
          business_name: string
          business_address?: string | null
          instagram_link?: string | null
          status?: "approved"
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          first_name?: string | null
          last_name?: string | null
          username?: string
          national_id?: string
          phone?: string
          business_name?: string
          business_address?: string | null
          instagram_link?: string | null
          status?: "approved"
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      blogger_profiles: {
        Row: {
          id: string
          user_id: string
          first_name: string | null
          last_name: string | null
          username: string
          national_id: string
          phone: string
          instagram_link: string | null
          followers_range: string
          status: "approved"
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          first_name?: string | null
          last_name?: string | null
          username: string
          national_id: string
          phone: string
          instagram_link?: string | null
          followers_range: string
          status?: "approved"
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          first_name?: string | null
          last_name?: string | null
          username?: string
          national_id?: string
          phone?: string
          instagram_link?: string | null
          followers_range?: string
          status?: "approved"
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      username_lookup: {
        Row: {
          id: string
          user_id: string
          username: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          username: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          username?: string
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_id_by_username: {
        Args: { p_username: string }
        Returns: string | null
      }
      check_username_available: {
        Args: { p_username: string }
        Returns: boolean
      }
      check_phone_available: {
        Args: { p_phone: string }
        Returns: boolean
      }
      check_national_id_available: {
        Args: { p_national_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "blogger" | "business" | "admin"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// Type helpers
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type TablesInsert<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type TablesUpdate<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']

// Convenience exports
export type Profile = Tables<'profiles'>
export type ProfileInsert = TablesInsert<'profiles'>
export type RegistrationRequest = Tables<'registration_requests'>
export type RegistrationRequestInsert = TablesInsert<'registration_requests'>
export type BusinessProfile = Tables<'business_profiles'>
export type BloggerProfile = Tables<'blogger_profiles'>

// Follower range options (150k minimum)
export const FOLLOWER_RANGE_OPTIONS = [
  { value: '150k-300k', label: '۱۵۰ تا ۳۰۰ هزار' },
  { value: '300k-500k', label: '۳۰۰ تا ۵۰۰ هزار' },
  { value: '500k-1m', label: '۵۰۰ هزار تا ۱ میلیون' },
  { value: '1m+', label: 'بیشتر از ۱ میلیون' },
] as const;

export type FollowerRange = typeof FOLLOWER_RANGE_OPTIONS[number]['value'];
