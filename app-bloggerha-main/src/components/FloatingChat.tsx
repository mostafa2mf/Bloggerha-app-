import { useState, useEffect, useRef } from "react";
import { MessageCircle, X, Send, Volume2, VolumeX, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import { chatMessageSchema, VALIDATION_LIMITS } from "@/lib/validations";
import { z } from "zod";

interface Message {
  id: string;
  content: string;
  sender_type: string;
  sender_id?: string | null;
  created_at: string;
  is_read: boolean;
  subject?: string | null;
}

interface GuestMessage {
  id: string;
  content: string;
  sender_type: string;
  is_read: boolean;
  created_at: string;
}

interface GuestInfo {
  id: string;
  session_id: string;
  full_name: string;
  email: string;
  phone: string;
}

const FloatingChat = () => {
  const { t } = useTranslation();
  
  // Guest info validation schema
  const guestInfoSchema = z.object({
    full_name: z.string().trim().min(2, t("name_min_error")).max(100, t("name_max_error")),
    email: z.string().trim().email(t("email_error")).max(255, t("email_max_error")),
    phone: z.string().trim().regex(/^09\d{9}$/, t("phone_error")),
  });

  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [guestMessages, setGuestMessages] = useState<GuestMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  // Guest user states
  const [guestInfo, setGuestInfo] = useState<GuestInfo | null>(null);
  const [showGuestForm, setShowGuestForm] = useState(false);
  const [guestFormData, setGuestFormData] = useState({
    full_name: "",
    email: "",
    phone: ""
  });
  const [guestFormErrors, setGuestFormErrors] = useState<Record<string, string>>({});

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();
  const location = useLocation();

  // Check if we're on admin dashboard - don't show chat there
  const isAdminDashboard = location.pathname.startsWith("/dashboard/admin");

  // Check if we're on business dashboard - don't show chat there (use Messages page instead)
  const isBusinessDashboard = location.pathname.startsWith("/dashboard/business");

  // Check if we're on blogger dashboard - use green color
  const isBloggerDashboard = location.pathname.startsWith("/dashboard/blogger");

  // Initialize audio
  useEffect(() => {
    audioRef.current = new Audio("data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2teleotHVqwAAB4FN5Dg5bSZU0dJnNfktpFOQkJ0sN7qsX5HMTuN1enAsZxqWIK/4e27l29YXX263e++mmxaXXm329/ApmpXU22x2eC/oGxZVmep0t2+oG1bWGWlztm7nm1cWWWhys+1mmldW2efyMivl2leXWqgx8SpmGhgYGujxcGlkmNfX2mhwryikGBdX2igwLqfjF5bXmafv7mdiVtYW2SdvbeahldWWWKbvLWYg1VUWWGZJ7SSgFNRV16WubCPfVBOVFyTt62Len1NTFRakbSqiXZKSVJYj7Gnh3RHRk9Wja6kg3FFRQ==");
  }, []);

  // Check for existing guest session
  useEffect(() => {
    const sessionId = localStorage.getItem('guest_chat_session');
    if (sessionId && !userId) {
      loadGuestSession(sessionId);
    }
  }, [userId]);

  const loadGuestSession = async (sessionId: string) => {
    const { data, error } = await supabase
      .from('guest_chats')
      .select('*')
      .eq('session_id', sessionId)
      .single();

    if (data && !error) {
      setGuestInfo(data as GuestInfo);
      loadGuestMessages(data.id);
    } else {
      localStorage.removeItem('guest_chat_session');
    }
  };

  const loadGuestMessages = async (guestChatId: string) => {
    const { data, error } = await supabase
      .from('guest_messages')
      .select('*')
      .eq('guest_chat_id', guestChatId)
      .order('created_at', { ascending: true });

    if (!error && data) {
      setGuestMessages(data as GuestMessage[]);
      const unread = data.filter(m => !m.is_read && m.sender_type === 'admin').length;
      setUnreadCount(unread);
    }
  };

  // Get current user and role
  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
        const { data: roleData } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .single();

        if (roleData) {
          setUserRole(roleData.role);
        }
      }
    };
    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUserId(session?.user?.id || null);
      if (session?.user?.id) {
        const { data: roleData } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', session.user.id)
          .single();

        if (roleData) {
          setUserRole(roleData.role);
        }
      } else {
        setUserRole(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Load messages for authenticated users
  useEffect(() => {
    if (!userId) return;

    const loadMessages = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
        .eq('subject', 'support_chat')
        .order('created_at', { ascending: true });

      if (!error && data) {
        setMessages(data);
        const unread = data.filter(m => !m.is_read && m.sender_type === 'admin').length;
        setUnreadCount(unread);
      }
    };

    loadMessages();
  }, [userId]);

  // Subscribe to realtime updates for authenticated users
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel('chat-messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `recipient_id=eq.${userId}`
        },
        (payload) => {
          const newMessage = payload.new as Message;
          if (newMessage.subject === 'support_chat') {
            setMessages(prev => [...prev, newMessage]);

            if (soundEnabled && audioRef.current) {
              audioRef.current.play().catch(() => { });
            }

            if (!isOpen) {
              setUnreadCount(prev => prev + 1);
              toast({
                title: t("new_message"),
                description: t("new_message_desc"),
              });
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, soundEnabled, isOpen, toast, t]);

  // Subscribe to realtime updates for guest users
  useEffect(() => {
    if (!guestInfo?.id) return;

    const channel = supabase
      .channel('guest-chat-messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'guest_messages',
          filter: `guest_chat_id=eq.${guestInfo.id}`
        },
        (payload) => {
          const newMessage = payload.new as GuestMessage;
          if (newMessage.sender_type === 'admin') {
            setGuestMessages(prev => [...prev, newMessage]);

            if (soundEnabled && audioRef.current) {
              audioRef.current.play().catch(() => { });
            }

            if (!isOpen) {
              setUnreadCount(prev => prev + 1);
              toast({
                title: t("new_message"),
                description: t("new_message_desc"),
              });
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [guestInfo?.id, soundEnabled, isOpen, toast, t]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, guestMessages]);

  // Mark messages as read when opening chat
  useEffect(() => {
    if (isOpen && userId && unreadCount > 0) {
      const markAsRead = async () => {
        await supabase
          .from('messages')
          .update({ is_read: true })
          .eq('recipient_id', userId)
          .eq('subject', 'support_chat')
          .eq('is_read', false);

        setUnreadCount(0);
      };
      markAsRead();
    }
  }, [isOpen, userId, unreadCount]);

  const getSenderType = (): string => {
    if (userRole === 'blogger') return 'blogger';
    if (userRole === 'business') return 'business';
    return 'landing';
  };

  const handleGuestFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuestFormErrors({});

    const validationResult = guestInfoSchema.safeParse(guestFormData);

    if (!validationResult.success) {
      const errors: Record<string, string> = {};
      validationResult.error.errors.forEach(err => {
        if (err.path[0]) {
          errors[err.path[0] as string] = err.message;
        }
      });
      setGuestFormErrors(errors);
      return;
    }

    setLoading(true);

    const sessionId = crypto.randomUUID();

    const { data, error } = await supabase
      .from('guest_chats')
      .insert({
        session_id: sessionId,
        full_name: validationResult.data.full_name,
        email: validationResult.data.email,
        phone: validationResult.data.phone,
      })
      .select()
      .single();

    if (error) {
      toast({
        title: t("error"),
        description: t("register_error"),
        variant: "destructive"
      });
    } else if (data) {
      localStorage.setItem('guest_chat_session', sessionId);
      setGuestInfo(data as GuestInfo);
      setShowGuestForm(false);
      toast({
        title: t("welcome"),
        description: t("guest_chat_welcome", { name: validationResult.data.full_name }),
      });
    }

    setLoading(false);
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    const validationResult = chatMessageSchema.safeParse({ content: message });

    if (!validationResult.success) {
      toast({
        title: t("error"),
        description: validationResult.error.errors[0]?.message || t("invalid_message"),
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    // For authenticated users
    if (userId) {
      const senderType = getSenderType();

      const { error } = await supabase
        .from('messages')
        .insert({
          content: validationResult.data.content,
          sender_id: userId,
          sender_type: senderType,
          subject: 'support_chat',
          is_read: false
        });

      if (error) {
        if (error.message.includes('Rate limit')) {
          toast({
            title: t("rate_limit_title"),
            description: t("rate_limit_error"),
            variant: "destructive"
          });
        } else {
          toast({
            title: t("error"),
            description: t("send_error"),
            variant: "destructive"
          });
        }
      } else {
        setMessages(prev => [...prev, {
          id: crypto.randomUUID(),
          content: validationResult.data.content,
          sender_type: senderType,
          sender_id: userId,
          created_at: new Date().toISOString(),
          is_read: false
        }]);
        setMessage("");
      }
    }
    // For guest users
    else if (guestInfo) {
      const { error } = await supabase
        .from('guest_messages')
        .insert({
          guest_chat_id: guestInfo.id,
          content: validationResult.data.content,
          sender_type: 'guest',
          is_read: false
        });

      if (error) {
        if (error.message.includes('Rate limit')) {
          toast({
            title: t("rate_limit_title"),
            description: t("rate_limit_error"),
            variant: "destructive"
          });
        } else {
          toast({
            title: t("error"),
            description: t("send_error"),
            variant: "destructive"
          });
        }
      } else {
        setGuestMessages(prev => [...prev, {
          id: crypto.randomUUID(),
          content: validationResult.data.content,
          sender_type: 'guest',
          is_read: false,
          created_at: new Date().toISOString()
        }]);
        setMessage("");
      }
    }

    setLoading(false);
  };

  const handleOpenChat = () => {
    setIsOpen(true);
    // If not logged in and no guest session, show guest form
    if (!userId && !guestInfo) {
      setShowGuestForm(true);
    }
  };

  const getButtonColors = () => {
    if (isBloggerDashboard) {
      return {
        gradient: "from-emerald-500 to-emerald-600",
        shadow: "shadow-emerald-500/40 hover:shadow-emerald-500/60",
        headerGradient: "from-emerald-500 to-emerald-600",
      };
    }
    return {
      gradient: "from-primary to-primary/80",
      shadow: "shadow-primary/40 hover:shadow-primary/60",
      headerGradient: "from-primary to-primary/80",
    };
  };

  const colors = getButtonColors();

  // Don't render on admin dashboard or business dashboard
  if (isAdminDashboard || isBusinessDashboard) {
    return null;
  }

  const currentMessages = userId ? messages : guestMessages;
  const canSendMessage = userId || guestInfo;

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Chat Window */}
      {isOpen && (
        <Card className="absolute bottom-20 right-0 w-80 sm:w-96 bg-card/95 backdrop-blur-xl border-border/50 shadow-2xl overflow-hidden animate-scale-in">
          {/* Header */}
          <div className={cn("p-4 flex items-center justify-between", `bg-gradient-to-r ${colors.headerGradient}`)}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-white">{t("support_online")}</h3>
                <p className="text-xs text-white/80">
                  {guestInfo ? t("guest_chat_welcome", { name: guestInfo.full_name }) : t("ready_to_help")}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {canSendMessage && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className="text-white hover:bg-white/20"
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="text-white hover:bg-white/20"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Guest Registration Form */}
          {showGuestForm && !guestInfo && !userId ? (
            <div className="p-4">
              <div className={cn(
                "w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center",
                "bg-primary/10"
              )}>
                <User className="w-8 h-8 text-primary" />
              </div>
              <h4 className="font-bold text-foreground mb-2 text-center">{t("contact_info")}</h4>
              <p className="text-sm text-muted-foreground mb-4 text-center">
                {t("start_chat_desc")}
              </p>

              <form onSubmit={handleGuestFormSubmit} className="space-y-3">
                <div>
                  <Label htmlFor="full_name" className="text-sm">{t("fullname")} *</Label>
                  <Input
                    id="full_name"
                    value={guestFormData.full_name}
                    onChange={(e) => setGuestFormData(prev => ({ ...prev, full_name: e.target.value }))}
                    placeholder="Ali Mohammadi"
                    className="mt-1"
                    disabled={loading}
                  />
                  {guestFormErrors.full_name && (
                    <p className="text-xs text-destructive mt-1">{guestFormErrors.full_name}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="email" className="text-sm">{t("email")} *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={guestFormData.email}
                    onChange={(e) => setGuestFormData(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="example@email.com"
                    className="mt-1"
                    dir="ltr"
                    disabled={loading}
                  />
                  {guestFormErrors.email && (
                    <p className="text-xs text-destructive mt-1">{guestFormErrors.email}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="phone" className="text-sm">{t("phone")} *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={guestFormData.phone}
                    onChange={(e) => setGuestFormData(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="09123456789"
                    className="mt-1"
                    dir="ltr"
                    disabled={loading}
                  />
                  {guestFormErrors.phone && (
                    <p className="text-xs text-destructive mt-1">{guestFormErrors.phone}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  className={cn("w-full text-white mt-4", `bg-gradient-to-r ${colors.gradient}`)}
                  disabled={loading}
                >
                  {loading ? t("submitting") : t("start_chat")}
                </Button>
              </form>
            </div>
          ) : canSendMessage ? (
            <>
              <div className="h-64 p-4 overflow-y-auto space-y-3">
                {/* Welcome message */}
                <div className="bg-muted/50 rounded-lg p-3 max-w-[80%]">
                  <p className="text-sm text-foreground">
                    {t("welcome_message")}
                  </p>
                </div>

                {/* Messages */}
                {currentMessages.map((msg) => {
                  const isOwnMessage = userId
                    ? (msg as Message).sender_id === userId
                    : msg.sender_type === 'guest';

                  return (
                    <div
                      key={msg.id}
                      className={cn(
                        "rounded-lg p-3 max-w-[80%]",
                        isOwnMessage
                          ? isBloggerDashboard
                            ? 'bg-emerald-500/20 mr-auto text-right'
                            : 'bg-primary/20 mr-auto text-right'
                          : 'bg-muted/50 ml-auto'
                      )}
                    >
                      <p className="text-sm text-foreground">{msg.content}</p>
                      <span className="text-xs text-muted-foreground mt-1 block">
                        {new Date(msg.created_at).toLocaleTimeString('fa-IR', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-4 border-t border-border/50">
                <form onSubmit={sendMessage} className="flex items-center gap-2">
                  <Input
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t("type_message")}
                    className="bg-background/50 border-border/50"
                    disabled={loading}
                    maxLength={VALIDATION_LIMITS.messages.contentMax}
                  />
                  <Button
                    type="submit"
                    size="icon"
                    className={cn("shrink-0", `bg-gradient-to-r ${colors.gradient} text-white`)}
                    disabled={loading || !message.trim()}
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </form>
              </div>
            </>
          ) : null}
        </Card>
      )}

      {/* Toggle Button */}
      <div className="relative">
        {unreadCount > 0 && !isOpen && (
          <span className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground text-xs w-5 h-5 rounded-full flex items-center justify-center animate-pulse">
            {unreadCount}
          </span>
        )}
        <Button
          onClick={handleOpenChat}
          size="icon"
          className={cn(
            "w-14 h-14 rounded-full text-white shadow-lg transition-all duration-300",
            `bg-gradient-to-r ${colors.gradient} ${colors.shadow}`,
            isOpen && "rotate-90"
          )}
        >
          {isOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <MessageCircle className="w-6 h-6" />
          )}
        </Button>
      </div>
    </div>
  );
};

export default FloatingChat;
