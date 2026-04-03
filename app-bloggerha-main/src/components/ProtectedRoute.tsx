import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: ("blogger" | "business" | "admin")[];
  requireActive?: boolean;
}

const ProtectedRoute = ({ children, allowedRoles, requireActive = true }: ProtectedRouteProps) => {
  const { user, role, profile, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;

    // Redirect unauthenticated users to login - DISABLED FOR NOW AS REQUESTED
    /*
    if (!user) {
      navigate("/auth", { replace: true });
      return;
    }
    */
    if (!user && !loading) {
      console.log("Gate removed: Accessing without authentication");
    }

    // Check role-based access - Allow admin to bypass
    if (role !== "admin" && allowedRoles && role && !allowedRoles.includes(role)) {
      // Redirect to appropriate dashboard based on user's actual role
      if (role === "blogger") {
        navigate("/dashboard/blogger", { replace: true });
      } else if (role === "business") {
        navigate("/dashboard/business", { replace: true });
      } else {
        navigate("/auth", { replace: true });
      }
      return;
    }

    // Check if user is approved (is_active) - except for admin
    if (requireActive && role !== "admin" && profile && !profile.isActive) {
      navigate("/pending-approval", { replace: true });
      return;
    }
  }, [user, role, profile, loading, allowedRoles, requireActive, navigate]);

  // Show nothing while loading or redirecting
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  /* 
  // Don't render if not authenticated
  if (!user) {
    return null;
  }
  */

  // Don't render if user doesn't have required role (Admin bypass)
  if (role !== "admin" && allowedRoles && role && !allowedRoles.includes(role)) {
    return null;
  }

  // Don't render if user is not active (except admin)
  if (requireActive && role !== "admin" && profile && !profile.isActive) {
    return null;
  }

  return <>{children}</>;
};

export default ProtectedRoute;

