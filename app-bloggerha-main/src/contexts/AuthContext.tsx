import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { AppRole, UserStatus, ProfileInsert, RegistrationRequestInsert } from "@/integrations/supabase/types";

// =====================================================
// TYPES
// =====================================================
interface UserProfile {
  firstName: string | null;
  lastName: string | null;
  username: string | null;
  businessName: string | null;
  isActive: boolean;
  status: UserStatus;
}

export interface BloggerSignupData {
  firstName: string;
  lastName: string;
  username: string;
  nationalId: string;
  phone: string;
  instagramLink?: string;
  followersRange: string;
}

export interface BusinessSignupData {
  firstName: string;
  lastName: string;
  username: string;
  nationalId: string;
  phone: string;
  businessName: string;
  businessAddress?: string;
  instagramLink?: string;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  role: AppRole | null;
  profile: UserProfile | null;
  loading: boolean;
  signUp: (
    role: "business" | "blogger",
    password: string,
    profileData: BloggerSignupData | BusinessSignupData
  ) => Promise<{ error: Error | null }>;
  signInWithUsername: (username: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// =====================================================
// HELPERS
// =====================================================
const normalizePhone = (phone: string): string => {
  return phone
    .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d).toString())
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d).toString())
    .replace(/\D/g, "");
};

const normalizeUsername = (username: string): string => {
  return username.trim().toLowerCase().replace(/\s+/g, "");
};

const toNullableString = (value?: string | null): string | null => {
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed.length ? trimmed : null;
};

// Generate a pseudo-email for Supabase Auth (required internally)
const generateInternalEmail = (username: string): string => {
  return `${normalizeUsername(username)}@bloggerha.internal`;
};

// =====================================================
// HOOK
// =====================================================
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

// =====================================================
// PROVIDER
// =====================================================
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<AppRole | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch user role from profiles table
  const fetchUserRole = async (userId: string): Promise<AppRole | null> => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("user_id", userId)
        .maybeSingle();

      if (error) {
        console.error("Error fetching role:", error);
        return null;
      }
      return (data?.role as AppRole) ?? null;
    } catch (err) {
      console.error("fetchUserRole error:", err);
      return null;
    }
  };

  // Fetch user profile data
  const fetchUserProfile = async (userId: string, userRole: AppRole | null): Promise<UserProfile> => {
    try {
      const { data: baseProfile, error: baseError } = await supabase
        .from("profiles")
        .select("first_name, last_name, username, status")
        .eq("user_id", userId)
        .maybeSingle();

      if (baseError) {
        console.error("Error fetching base profile:", baseError);
      }

      let businessName: string | null = null;
      if (userRole === "business") {
        const { data: businessData } = await supabase
          .from("business_profiles")
          .select("business_name")
          .eq("user_id", userId)
          .maybeSingle();
        businessName = businessData?.business_name ?? null;
      }

      const status = (baseProfile?.status as UserStatus) ?? "pending";

      return {
        firstName: baseProfile?.first_name ?? null,
        lastName: baseProfile?.last_name ?? null,
        username: baseProfile?.username ?? null,
        businessName,
        isActive: status === "approved",
        status,
      };
    } catch (err) {
      console.error("fetchUserProfile error:", err);
      return {
        firstName: null,
        lastName: null,
        username: null,
        businessName: null,
        isActive: false,
        status: "pending",
      };
    }
  };

  // Load user data
  const loadUserData = async (userId: string) => {
    const userRole = await fetchUserRole(userId);
    setRole(userRole);
    const userProfile = await fetchUserProfile(userId, userRole);
    setProfile(userProfile);
  };

  // Refresh profile (can be called externally)
  const refreshProfile = async () => {
    if (user) {
      await loadUserData(user.id);
    }
  };

  // Auth state listener
  useEffect(() => {
    let isMounted = true;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!isMounted) return;

      setSession(nextSession);
      setUser(nextSession?.user ?? null);

      if (nextSession?.user) {
        // Use setTimeout to avoid potential race conditions
        setTimeout(() => {
          if (isMounted) {
            loadUserData(nextSession.user.id);
          }
        }, 0);
      } else {
        setRole(null);
        setProfile(null);
      }
      setLoading(false);
    });

    // Initial session check
    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      if (!isMounted) return;

      setSession(currentSession);
      setUser(currentSession?.user ?? null);

      if (currentSession?.user) {
        loadUserData(currentSession.user.id);
      } else {
        setRole(null);
        setProfile(null);
      }
      setLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // =====================================================
  // SIGN UP (Registration)
  // =====================================================
  const signUp = async (
    userRole: "business" | "blogger",
    password: string,
    profileData: BloggerSignupData | BusinessSignupData
  ): Promise<{ error: Error | null }> => {
    try {
      const normalizedUsername = normalizeUsername(profileData.username);
      const normalizedPhone = normalizePhone(profileData.phone);
      const internalEmail = generateInternalEmail(normalizedUsername);

      // 1. Create auth user with internal email
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: internalEmail,
        password,
        options: {
          data: {
            role: userRole,
            username: normalizedUsername,
          },
        },
      });

      if (authError) {
        // Handle duplicate user
        if (authError.message.includes("already registered")) {
          return { error: new Error("این نام کاربری قبلاً ثبت شده است.") };
        }
        return { error: new Error(authError.message) };
      }

      if (!authData.user) {
        return { error: new Error("خطا در ایجاد حساب کاربری") };
      }

      const authUserId = authData.user.id;

      // 2. Create base profile
      const profilePayload: ProfileInsert = {
        user_id: authUserId,
        role: userRole,
        first_name: toNullableString(profileData.firstName),
        last_name: toNullableString(profileData.lastName),
        username: normalizedUsername,
        national_id: profileData.nationalId.trim(),
        phone: normalizedPhone,
        status: "pending",
      };

      const { error: profileError } = await supabase
        .from("profiles")
        .insert(profilePayload);

      if (profileError) {
        console.error("Profile insert error:", profileError);
        // Check for duplicate constraints
        if (profileError.message.includes("duplicate") || profileError.code === "23505") {
          if (profileError.message.includes("username")) {
            return { error: new Error("این نام کاربری قبلاً استفاده شده است.") };
          }
          if (profileError.message.includes("phone")) {
            return { error: new Error("این شماره تلفن قبلاً ثبت شده است.") };
          }
          if (profileError.message.includes("national_id")) {
            return { error: new Error("این کد ملی قبلاً ثبت شده است.") };
          }
        }
        return { error: new Error("خطا در ذخیره اطلاعات پروفایل") };
      }

      // 3. Create username lookup for login
      await supabase.from("username_lookup").insert({
        user_id: authUserId,
        username: normalizedUsername,
      });

      // 4. Create registration request
      const requestPayload: RegistrationRequestInsert = {
        user_id: authUserId,
        role: userRole,
        first_name: toNullableString(profileData.firstName),
        last_name: toNullableString(profileData.lastName),
        username: normalizedUsername,
        national_id: profileData.nationalId.trim(),
        phone: normalizedPhone,
        business_name: userRole === "business" ? (profileData as BusinessSignupData).businessName : null,
        business_address: userRole === "business" ? toNullableString((profileData as BusinessSignupData).businessAddress) : null,
        instagram_link: toNullableString(profileData.instagramLink),
        followers_range: userRole === "blogger" ? (profileData as BloggerSignupData).followersRange : null,
        status: "pending",
      };

      const { error: requestError } = await supabase
        .from("registration_requests")
        .insert(requestPayload);

      if (requestError) {
        console.error("Registration request error:", requestError);
        // Continue anyway - profile is created
      }

      // Update local state
      setRole(userRole);
      setProfile({
        firstName: toNullableString(profileData.firstName),
        lastName: toNullableString(profileData.lastName),
        username: normalizedUsername,
        businessName: userRole === "business" ? (profileData as BusinessSignupData).businessName : null,
        isActive: false,
        status: "pending",
      });

      return { error: null };
    } catch (err) {
      console.error("signUp error:", err);
      return { error: err instanceof Error ? err : new Error("خطای ناشناخته در ثبت‌نام") };
    }
  };

  // =====================================================
  // SIGN IN WITH USERNAME
  // =====================================================
  const signInWithUsername = async (
    username: string,
    password: string
  ): Promise<{ error: Error | null }> => {
    try {
      const normalizedUsername = normalizeUsername(username);
      const internalEmail = generateInternalEmail(normalizedUsername);

      const { data, error } = await supabase.auth.signInWithPassword({
        email: internalEmail,
        password,
      });

      if (error) {
        // User-friendly error messages
        if (error.message.includes("Invalid login")) {
          return { error: new Error("نام کاربری یا رمز عبور اشتباه است.") };
        }
        return { error: new Error(error.message) };
      }

      if (data.user) {
        await loadUserData(data.user.id);
      }

      return { error: null };
    } catch (err) {
      console.error("signInWithUsername error:", err);
      return { error: err instanceof Error ? err : new Error("خطا در ورود") };
    }
  };

  // =====================================================
  // SIGN OUT
  // =====================================================
  const signOut = async () => {
    await supabase.auth.signOut();
    setRole(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        role,
        profile,
        loading,
        signUp,
        signInWithUsername,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
