import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2 } from "lucide-react";

interface AdminProtectedRouteProps {
  children: ReactNode;
}

/**
 * Admin Protected Route Component
 * Only allows access to users with role = 'admin'
 */
export const AdminProtectedRoute = ({ children }: AdminProtectedRouteProps) => {
  const { user, role, loading } = useAuth();

  // Show loading state while checking auth
  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-yellow-500" />
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Redirect to home if not admin
  if (role !== "admin") {
    return <Navigate to="/" replace />;
  }

  // User is authenticated and is admin
  return <>{children}</>;
};
