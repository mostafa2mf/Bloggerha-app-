import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const SplashPage = () => {
  const { user, profile, role, loading } = useAuth();
  const navigate = useNavigate();
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    // Show animation after a short delay
    const showTimer = setTimeout(() => setShowContent(true), 100);
    return () => clearTimeout(showTimer);
  }, []);

  useEffect(() => {
    if (loading) return;

    // After splash animation, navigate to appropriate page
    const navigationTimer = setTimeout(() => {
      if (!user || !profile) {
        navigate("/login", { replace: true });
        return;
      }

      // Route based on status
      if (profile.status === "pending") {
        navigate("/pending", { replace: true });
      } else if (profile.status === "rejected") {
        navigate("/rejected", { replace: true });
      } else if (profile.status === "blocked") {
        navigate("/blocked", { replace: true });
      } else if (profile.status === "approved") {
        // Route to appropriate dashboard
        if (role === "blogger") {
          navigate("/dashboard/blogger", { replace: true });
        } else if (role === "business") {
          navigate("/dashboard/business", { replace: true });
        } else if (role === "admin") {
          navigate("/admin", { replace: true });
        } else {
          navigate("/", { replace: true });
        }
      } else {
        navigate("/", { replace: true });
      }
    }, 2500); // 2.5 seconds splash

    return () => clearTimeout(navigationTimer);
  }, [user, profile, role, loading, navigate]);

  return (
    <div className="fixed inset-0 bg-background overflow-hidden flex items-center justify-center">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Gradient orbs */}
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-amber-500/20 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-3xl animate-pulse delay-500" />
        
        {/* Grid pattern */}
        <div 
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px'
          }}
        />

        {/* Floating particles */}
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-primary/30 rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${5 + Math.random() * 10}s`,
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div 
        className={`relative z-10 text-center transform transition-all duration-1000 ${
          showContent ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
        }`}
      >
        {/* Logo */}
        <div className="mb-8">
          <div className="w-32 h-32 mx-auto mb-6 relative">
            {/* Logo glow */}
            <div className="absolute inset-0 bg-primary/30 rounded-full blur-2xl animate-pulse" />
            
            {/* Logo container */}
            <div className="relative w-full h-full rounded-full bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 flex items-center justify-center overflow-hidden">
              {/* Try to load logo image, fallback to text */}
              <img 
                src="/assets/logo.png" 
                alt="Bloggerha"
                className="w-20 h-20 object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  const sibling = e.currentTarget.nextElementSibling;
                  if (sibling) (sibling as HTMLElement).style.display = 'block';
                }}
              />
              <span className="hidden text-4xl font-bold text-primary">B</span>
            </div>
          </div>

          {/* Brand name */}
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary via-amber-500 to-primary bg-clip-text text-transparent animate-gradient-x">
            بلاگرها
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            پلتفرم اینفلوئنسر مارکتینگ
          </p>
        </div>

        {/* Loading indicator */}
        <div className="flex flex-col items-center gap-4">
          <div className="flex gap-2">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="w-3 h-3 bg-primary rounded-full animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
          <p className="text-sm text-muted-foreground animate-pulse">
            در حال آماده‌سازی...
          </p>
        </div>
      </div>

      {/* Custom styles for animations */}
      <style>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0) translateX(0);
            opacity: 0.3;
          }
          50% {
            transform: translateY(-20px) translateX(10px);
            opacity: 0.8;
          }
        }
        .animate-float {
          animation: float ease-in-out infinite;
        }
        @keyframes gradient-x {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }
        .animate-gradient-x {
          background-size: 200% 200%;
          animation: gradient-x 3s ease infinite;
        }
      `}</style>
    </div>
  );
};

export default SplashPage;
