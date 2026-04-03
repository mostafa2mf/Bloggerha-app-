import { useState, useEffect, useRef, useCallback } from "react";
import { AdminDashboardLayout } from "@/components/admin/AdminDashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import {
  Search,
  MessageSquare,
  Send,
  Loader2,
  Image as ImageIcon,
  Mic,
  Check,
  CheckCheck,
  Building2,
  User as UserIcon,
  Globe,
  Headphones,
  Bell
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { Helmet } from "react-helmet-async";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "react-i18next";

interface Message {
  id: string;
  content: string;
  sender_id: string | null;
  recipient_id: string | null;
  sender_type: string;
  created_at: string;
  is_read: boolean;
  subject?: string;
}

interface ChatPartner {
  id: string;
  name: string;
  type: "business" | "blogger" | "guest";
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isGuest: boolean;
  email?: string;
  phone?: string;
}

export default function AdminSupportChatPage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [partners, setPartners] = useState<ChatPartner[]>([]);
  const [selectedPartner, setSelectedPartner] = useState<ChatPartner | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "blogger" | "business" | "guest">("all");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchPartners = useCallback(async () => {
    try {
      const partnerMap = new Map<string, ChatPartner>();

      // 1. Fetch authenticated users who have support_chat messages
      const { data: authMessages, error: authError } = await supabase
        .from("messages")
        .select("*")
        .eq("subject", "support_chat")
        .order("created_at", { ascending: false });

      if (authError) throw authError;

      for (const msg of authMessages || []) {
        const pId = msg.sender_type === "admin" ? msg.recipient_id! : msg.sender_id!;
        if (!pId) continue;

        if (!partnerMap.has(pId)) {
          partnerMap.set(pId, {
            id: pId,
            name: t("loading"),
            type: "blogger", // default
            lastMessage: msg.content,
            lastMessageTime: msg.created_at,
            unreadCount: (msg.sender_type !== "admin" && !msg.is_read) ? 1 : 0,
            isGuest: false
          });
        } else if (msg.sender_type !== "admin" && !msg.is_read) {
          const p = partnerMap.get(pId)!;
          p.unreadCount++;
        }
      }

      // 2. Fetch guest chats
      const { data: guestChats, error: guestError } = await supabase
        .from("guest_chats")
        .select("*")
        .order("created_at", { ascending: false });

      if (guestError) throw guestError;

      for (const guest of guestChats || []) {
        // Get last message for this guest
        const { data: lastGuestMsg } = await supabase
          .from("guest_messages")
          .select("*")
          .eq("guest_chat_id", guest.id)
          .order("created_at", { ascending: false })
          .limit(1);

        const { count: unreadCount } = await supabase
          .from("guest_messages")
          .select("*", { count: "exact", head: true })
          .eq("guest_chat_id", guest.id)
          .eq("sender_type", "guest")
          .eq("is_read", false);

        partnerMap.set(`guest_${guest.id}`, {
          id: guest.id,
          name: guest.full_name,
          type: "guest",
          lastMessage: lastGuestMsg?.[0]?.content || t("new_chat"),
          lastMessageTime: lastGuestMsg?.[0]?.created_at || guest.created_at,
          unreadCount: unreadCount || 0,
          isGuest: true,
          email: guest.email,
          phone: guest.phone
        });
      }

      const partnerList = Array.from(partnerMap.values());

      // Enrich auth partners with names and real types
      const enrichedPartners = await Promise.all(partnerList.map(async (p) => {
        if (p.isGuest) return p;

        // Check business profile
        const { data: biz } = await supabase.from("business_profiles").select("business_name").eq("user_id", p.id).maybeSingle();
        if (biz) return { ...p, name: biz.business_name, type: "business" as const };

        // Check blogger/regular profile
        const { data: prof } = await supabase.from("profiles").select("full_name").eq("user_id", p.id).maybeSingle();
        const { data: role } = await supabase.from("user_roles").select("role").eq("user_id", p.id).maybeSingle();

        return {
          ...p,
          name: prof?.full_name || t("unknown_user"),
          type: (role?.role === "blogger" ? "blogger" : "guest") as any
        };
      }));

      // Sort by last message time
      enrichedPartners.sort((a, b) => new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime());

      setPartners(enrichedPartners);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [t]);

  const fetchMessages = useCallback(async (partner: ChatPartner) => {
    try {
      if (partner.isGuest) {
        const { data, error } = await supabase
          .from("guest_messages")
          .select("*")
          .eq("guest_chat_id", partner.id)
          .order("created_at", { ascending: true });

        if (error) throw error;
        setMessages(data || []);

        // Mark as read
        await supabase
          .from("guest_messages")
          .update({ is_read: true })
          .eq("guest_chat_id", partner.id)
          .eq("sender_type", "guest")
          .eq("is_read", false);
      } else {
        const { data, error } = await supabase
          .from("messages")
          .select("*")
          .or(`and(sender_id.eq.${partner.id},recipient_id.is.null),and(sender_id.is.null,recipient_id.eq.${partner.id})`)
          .eq("subject", "support_chat")
          .order("created_at", { ascending: true });

        if (error) throw error;
        setMessages(data || []);

        // Mark as read
        await supabase
          .from("messages")
          .update({ is_read: true })
          .eq("sender_id", partner.id)
          .eq("is_read", false);
      }

      // Update local partner list unread count
      setPartners(prev => prev.map(p => p.id === partner.id ? { ...p, unreadCount: 0 } : p));
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    fetchPartners();
  }, [fetchPartners]);

  useEffect(() => {
    if (selectedPartner) {
      fetchMessages(selectedPartner);
    }
  }, [selectedPartner, fetchMessages]);

  // Realtime Subscriptions
  useEffect(() => {
    const messagesChannel = supabase
      .channel("messages-realtime")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: "subject=eq.support_chat" }, (payload) => {
        const newMsg = payload.new as Message;
        if (selectedPartner && !selectedPartner.isGuest && (newMsg.sender_id === selectedPartner.id || newMsg.recipient_id === selectedPartner.id)) {
          setMessages(prev => [...prev, newMsg]);
          if (newMsg.sender_id === selectedPartner.id) {
            supabase.from("messages").update({ is_read: true }).eq("id", newMsg.id);
          }
        }
        fetchPartners();
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "guest_messages" }, (payload) => {
        const newMsg = payload.new as any;
        if (selectedPartner?.isGuest && newMsg.guest_chat_id === selectedPartner.id) {
          setMessages(prev => [...prev, newMsg]);
          if (newMsg.sender_type === "guest") {
            supabase.from("guest_messages").update({ is_read: true }).eq("id", newMsg.id);
          }
        }
        fetchPartners();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(messagesChannel);
    };
  }, [selectedPartner, fetchPartners]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!selectedPartner || !newMessage.trim() || !user) return;

    setSending(true);
    try {
      let data, error;

      if (selectedPartner.isGuest) {
        ({ data, error } = await supabase
          .from("guest_messages")
          .insert({
            guest_chat_id: selectedPartner.id,
            content: newMessage,
            sender_type: "admin",
            is_read: false
          })
          .select()
          .single());
      } else {
        ({ data, error } = await supabase
          .from("messages")
          .insert({
            content: newMessage,
            sender_id: user.id,
            recipient_id: selectedPartner.id,
            sender_type: "admin",
            subject: "support_chat",
            is_read: false
          })
          .select()
          .single());
      }

      if (error) throw error;
      setMessages(prev => [...prev, data]);
      setNewMessage("");

      // Update partner list timestamp locally
      setPartners(prev => prev.map(p => p.id === selectedPartner.id ? { ...p, lastMessage: newMessage, lastMessageTime: new Date().toISOString() } : p));
    } catch (err) {
      toast.error(t("error_sending_message"));
    } finally {
      setSending(false);
    }
  };

  const formatTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString(i18n.language === "fa" ? "fa-IR" : "en-US", { hour: "2-digit", minute: "2-digit" });
  };

  const filteredPartners = partners.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.email?.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (p.phone?.includes(searchQuery));
    const matchesFilter = filterType === "all" || p.type === filterType;
    return matchesSearch && matchesFilter;
  });

  return (
    <AdminDashboardLayout title={t("support_chat_center")}>
      <Helmet>
        <title>{t("support_chat_title")}</title>
      </Helmet>

      <div className="flex bg-card/40 backdrop-blur-xl border border-border/30 rounded-3xl overflow-hidden h-[calc(100vh-160px)] shadow-2xl">
        {/* Sidebar: Partners List */}
        <div className="w-80 border-l border-border/30 flex flex-col bg-background/30 backdrop-blur-md">
          <div className="p-4 border-b border-border/30 bg-card/20 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2">
                <Headphones className="w-4 h-4 text-primary" />
                {t("conversations")}
              </h3>
              <Badge variant="outline" className="text-[10px] border-primary/30 text-primary">
                {t("active_conversations_count", { count: partners.length })}
              </Badge>
            </div>

            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder={t("search")}
                className="pr-10 bg-background/40 border-border/20 focus:border-primary/50 text-sm h-10 rounded-xl"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>

            <Tabs value={filterType} onValueChange={v => setFilterType(v as any)} className="w-full">
              <TabsList className="grid grid-cols-4 h-8 bg-background/40 p-1">
                <TabsTrigger value="all" className="text-[10px]">{t("all")}</TabsTrigger>
                <TabsTrigger value="guest" className="text-[10px]">{t("guest_label")}</TabsTrigger>
                <TabsTrigger value="blogger" className="text-[10px]">{t("blogger_label")}</TabsTrigger>
                <TabsTrigger value="business" className="text-[10px]">{t("brand_label")}</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <ScrollArea className="flex-1">
            {loading ? (
              <div className="p-12 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary/40" /></div>
            ) : filteredPartners.length === 0 ? (
              <div className="p-12 text-center">
                <MessageSquare className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
                <p className="text-sm text-muted-foreground">{t("no_chats_found")}</p>
              </div>
            ) : (
              <div className="divide-y divide-border/10">
                {filteredPartners.map(p => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPartner(p)}
                    className={cn(
                      "w-full p-4 flex gap-3 text-right hover:bg-primary/5 transition-all relative group",
                      selectedPartner?.id === p.id && "bg-primary/10"
                    )}
                  >
                    {selectedPartner?.id === p.id && (
                      <div className="absolute inset-y-0 right-0 w-1 bg-primary rounded-l-full" />
                    )}

                    <div className="relative shrink-0">
                      <div className={cn(
                        "w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110",
                        p.type === "business" ? "bg-blue-500/10 text-blue-500" :
                          p.type === "blogger" ? "bg-amber-500/10 text-amber-500" :
                            "bg-purple-500/10 text-purple-500"
                      )}>
                        {p.type === "business" ? <Building2 className="w-6 h-6" /> :
                          p.type === "blogger" ? <UserIcon className="w-6 h-6" /> :
                            <Globe className="w-6 h-6" />}
                      </div>
                      {p.unreadCount > 0 && (
                        <span className="absolute -top-1 -left-1 w-5 h-5 bg-primary text-primary-foreground text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-background animate-bounce">
                          {p.unreadCount}
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-bold truncate text-sm text-foreground">{p.name}</span>
                        <span className="text-[9px] text-muted-foreground whitespace-nowrap mr-2 font-medium">
                          {formatTime(p.lastMessageTime)}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground truncate opacity-70 group-hover:opacity-100 transition-opacity">
                        {p.lastMessage}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-background/20 relative">
          {selectedPartner ? (
            <>
              {/* Header */}
              <div className="p-4 border-b border-border/30 flex items-center justify-between bg-card/20 backdrop-blur-xl">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center",
                    selectedPartner.type === "business" ? "bg-blue-500/10 text-blue-500" :
                      selectedPartner.type === "blogger" ? "bg-amber-500/10 text-amber-500" :
                        "bg-purple-500/10 text-purple-500"
                  )}>
                    {selectedPartner.type === "business" ? <Building2 className="w-5 h-5" /> :
                      selectedPartner.type === "blogger" ? <UserIcon className="w-5 h-5" /> :
                        <Globe className="w-5 h-5" />}
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground flex items-center gap-2">
                      {selectedPartner.name}
                      {selectedPartner.isGuest ? (
                        <Badge variant="secondary" className="text-[9px] h-4">{t("guest_label")}</Badge>
                      ) : (
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      )}
                    </h3>
                    <p className="text-[10px] text-muted-foreground">
                      {selectedPartner.email || (selectedPartner.isGuest ? t("website_chat") : t("verified_user"))}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary">
                    <Bell className="w-5 h-5" />
                  </Button>
                  <Button variant="outline" size="sm" className="rounded-xl text-xs border-border/50">
                    {t("more_info")}
                  </Button>
                </div>
              </div>

              {/* Messages Container */}
              <ScrollArea className="flex-1 p-6 bg-gradient-to-b from-transparent to-primary/5">
                <div className="space-y-6">
                  {messages.map((m) => {
                    const isAdmin = m.sender_type === "admin";
                    return (
                      <div key={m.id} className={cn(
                        "flex flex-col group",
                        isAdmin ? "mr-auto items-start" : "ml-auto items-end"
                      )}>
                        <div className={cn(
                          "p-4 rounded-2xl shadow-xl max-w-[85%] relative transition-all hover:scale-[1.01]",
                          isAdmin
                            ? "bg-primary text-primary-foreground rounded-tr-none shadow-primary/20"
                            : "bg-card/80 border border-border/50 text-foreground rounded-tl-none shadow-black/20"
                        )}>
                          {m.content.startsWith("[تصویر]:") ? (
                            <img src={m.content.replace("[تصویر]:", "").trim()} alt={t("attachment")} className="max-w-xs rounded-lg cursor-pointer hover:opacity-90" onClick={() => window.open(m.content.replace("[تصویر]:", "").trim(), "_blank")} />
                          ) : m.content.startsWith("[ویس]:") ? (
                            <div className="flex items-center gap-3 py-1">
                              <div className="w-10 h-10 rounded-full bg-background/20 flex items-center justify-center">
                                <Mic className="w-5 h-5" />
                              </div>
                              <div className="flex-1">
                                <div className="h-1 bg-background/20 rounded-full w-24 overflow-hidden mb-1">
                                  <div className="h-full bg-background/60 w-1/2" />
                                </div>
                                <p className="text-[10px] opacity-70">{t("voice_message")}</p>
                              </div>
                              <Button variant="ghost" size="sm" className="h-7 text-xs px-2" asChild>
                                <a href={m.content.replace("[ویس]:", "").trim()} target="_blank">{t("all")}</a>
                              </Button>
                            </div>
                          ) : (
                            <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.content}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-2 px-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="text-[9px] font-medium text-muted-foreground">{formatTime(m.created_at)}</span>
                          {isAdmin && (
                            m.is_read ? <CheckCheck className="w-3.5 h-3.5 text-primary" /> : <Check className="w-3.5 h-3.5 text-muted-foreground" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              {/* Input Area */}
              <div className="p-6 border-t border-border/30 bg-card/40 backdrop-blur-xl">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="w-10 h-10 rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors">
                      <ImageIcon className="w-5 h-5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="w-10 h-10 rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors">
                      <Mic className="w-5 h-5" />
                    </Button>
                  </div>

                  <div className="flex-1 relative">
                    <Input
                      value={newMessage}
                      onChange={e => setNewMessage(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      placeholder={t("type_reply")}
                      className="bg-background/40 border-border/20 focus:border-primary/50 text-sm h-12 rounded-2xl pr-4 pl-4 transition-all"
                      disabled={sending}
                    />
                  </div>

                  <Button
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim() || sending}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground w-12 h-12 rounded-2xl shadow-lg shadow-primary/30 transition-all active:scale-95"
                  >
                    {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-12 bg-gradient-to-br from-background/50 to-primary/5">
              <div className="w-32 h-32 rounded-3xl bg-primary/5 flex items-center justify-center mb-8 relative">
                <div className="absolute inset-0 bg-primary/10 blur-3xl rounded-full" />
                <MessageSquare className="w-16 h-16 text-primary animate-pulse relative z-10" />
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-4">{t("live_messaging_center")}</h3>
              <p className="text-muted-foreground max-w-sm leading-relaxed">
                {t("live_messaging_center_desc")}
              </p>
              <div className="mt-8 flex gap-4 text-[10px] text-muted-foreground">
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-blue-500" /> {t("brand_label")}</div>
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-amber-500" /> {t("blogger_label")}</div>
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-purple-500" /> {t("guest_label")}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminDashboardLayout>
  );
}

// Fixed a small syntax error in the original file (the export default was there, but I need to make sure I wrap it correctly if I use the layout)
// Wait, the original file was:
// export default function AdminSupportChatPage() { ... }
// I'll keep it as export default.