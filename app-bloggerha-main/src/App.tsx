import { Toaster } from "@/components/ui/toaster";
import BloggerMessagesPage from "@/pages/BloggerMessagesPage";
import BusinessMessagesPage from "@/pages/BusinessMessagesPage";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/components/ThemeProvider";

// Pages
import Index from "./pages/Index";
import LoginPage from "./pages/LoginPage";
import SplashPage from "./pages/SplashPage";
import PendingPage from "./pages/PendingPage";
import RejectedPage from "./pages/RejectedPage";
import BlockedPage from "./pages/BlockedPage";
import BloggerDashboard from "./pages/BloggerDashboard";
import BloggerExplorePage from "./pages/BloggerExplorePage";
import BloggerInvitationsPage from "./pages/BloggerInvitationsPage";
import BloggerReviewsPage from "./pages/BloggerReviewsPage";
import BloggerProfilePage from "./pages/BloggerProfilePage";
import BusinessDashboard from "./pages/BusinessDashboard";
import BusinessInvitationsPage from "./pages/BusinessInvitationsPage";
import BusinessCampaignsPage from "./pages/BusinessCampaignsPage";
import BusinessProfilePage from "./pages/BusinessProfilePage";
import BloggerRegisterPage from "./pages/BloggerRegisterPage";
import BusinessRegisterPage from "./pages/BusinessRegisterPage";
import NotFound from "./pages/NotFound";
import FloatingChat from "./components/FloatingChat";

// Admin Pages
import { AdminProtectedRoute } from "./components/AdminProtectedRoute";
import AdminDashboard from "./pages/AdminDashboard";
import AdminBloggersPage from "./pages/AdminBloggersPage";
import AdminBusinessesPage from "./pages/AdminBusinessesPage";
import AdminCampaignsPage from "./pages/AdminCampaignsPage";
import AdminPendingBloggersPage from "./pages/AdminPendingBloggersPage";
import AdminPendingBusinessesPage from "./pages/AdminPendingBusinessesPage";
import AdminActiveBloggersPage from "./pages/AdminActiveBloggersPage";
import AdminInactiveBloggersPage from "./pages/AdminInactiveBloggersPage";
import AdminActiveCampaignsPage from "./pages/AdminActiveCampaignsPage";
import AdminPendingCampaignsPage from "./pages/AdminPendingCampaignsPage";
import AdminInactiveCampaignsPage from "./pages/AdminInactiveCampaignsPage";
import AdminPastCampaignsPage from "./pages/AdminPastCampaignsPage";
import AdminNotificationsPage from "./pages/AdminNotificationsPage";
import AdminReportsPage from "./pages/AdminReportsPage";
import AdminReviewsPage from "./pages/AdminReviewsPage";
import AdminMessagesPage from "./pages/AdminMessagesPage";
import AdminSettingsPage from "./pages/AdminSettingsPage";

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AuthProvider>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Index />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/splash" element={<SplashPage />} />
                
                {/* Registration Routes */}
                <Route path="/register/blogger" element={<BloggerRegisterPage />} />
                <Route path="/register/business" element={<BusinessRegisterPage />} />

                {/* Status Pages */}
                <Route path="/pending" element={<PendingPage />} />
                <Route path="/rejected" element={<RejectedPage />} />
                <Route path="/blocked" element={<BlockedPage />} />

                {/* Blogger Routes */}
                <Route path="/dashboard/blogger" element={<BloggerDashboard />} />
                <Route path="/dashboard/blogger/explore" element={<BloggerExplorePage />} />
                <Route path="/dashboard/blogger/invitations" element={<BloggerInvitationsPage />} />
                <Route path="/dashboard/blogger/reviews" element={<BloggerReviewsPage />} />
                <Route path="/dashboard/blogger/profile" element={<BloggerProfilePage />} />
                <Route path="/dashboard/blogger/messages" element={<BloggerMessagesPage />} />

                {/* Business Routes */}
                <Route path="/dashboard/business" element={<BusinessDashboard />} />
                <Route path="/dashboard/business/invitations" element={<BusinessInvitationsPage />} />
                <Route path="/dashboard/business/campaigns" element={<BusinessCampaignsPage />} />
                <Route path="/dashboard/business/profile" element={<BusinessProfilePage />} />
                <Route path="/dashboard/business/messages" element={<BusinessMessagesPage />} />

                {/* Admin Routes - Protected */}
                <Route path="/dashboard/admin" element={<AdminProtectedRoute><AdminDashboard /></AdminProtectedRoute>} />
                <Route path="/dashboard/admin/bloggers" element={<AdminProtectedRoute><AdminBloggersPage /></AdminProtectedRoute>} />
                <Route path="/dashboard/admin/bloggers/active" element={<AdminProtectedRoute><AdminActiveBloggersPage /></AdminProtectedRoute>} />
                <Route path="/dashboard/admin/bloggers/inactive" element={<AdminProtectedRoute><AdminInactiveBloggersPage /></AdminProtectedRoute>} />
                <Route path="/dashboard/admin/pending-bloggers" element={<AdminProtectedRoute><AdminPendingBloggersPage /></AdminProtectedRoute>} />
                <Route path="/dashboard/admin/businesses" element={<AdminProtectedRoute><AdminBusinessesPage /></AdminProtectedRoute>} />
                <Route path="/dashboard/admin/pending-businesses" element={<AdminProtectedRoute><AdminPendingBusinessesPage /></AdminProtectedRoute>} />
                <Route path="/dashboard/admin/campaigns" element={<AdminProtectedRoute><AdminCampaignsPage /></AdminProtectedRoute>} />
                <Route path="/dashboard/admin/campaigns/active" element={<AdminProtectedRoute><AdminActiveCampaignsPage /></AdminProtectedRoute>} />
                <Route path="/dashboard/admin/campaigns/pending" element={<AdminProtectedRoute><AdminPendingCampaignsPage /></AdminProtectedRoute>} />
                <Route path="/dashboard/admin/campaigns/inactive" element={<AdminProtectedRoute><AdminInactiveCampaignsPage /></AdminProtectedRoute>} />
                <Route path="/dashboard/admin/campaigns/past" element={<AdminProtectedRoute><AdminPastCampaignsPage /></AdminProtectedRoute>} />
                <Route path="/dashboard/admin/notifications" element={<AdminProtectedRoute><AdminNotificationsPage /></AdminProtectedRoute>} />
                <Route path="/dashboard/admin/reports" element={<AdminProtectedRoute><AdminReportsPage /></AdminProtectedRoute>} />
                <Route path="/dashboard/admin/reviews" element={<AdminProtectedRoute><AdminReviewsPage /></AdminProtectedRoute>} />
                <Route path="/dashboard/admin/messages" element={<AdminProtectedRoute><AdminMessagesPage /></AdminProtectedRoute>} />
                <Route path="/dashboard/admin/settings" element={<AdminProtectedRoute><AdminSettingsPage /></AdminProtectedRoute>} />

                {/* 404 */}
                <Route path="*" element={<NotFound />} />
              </Routes>
              <FloatingChat />
            </AuthProvider>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
