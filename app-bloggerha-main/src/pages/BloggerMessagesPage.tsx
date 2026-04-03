import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Shield, Loader2 } from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { chatMessageSchema, VALIDATION_LIMITS } from "@/lib/validations";
import { useTranslation } from "react-i18next";

interface Message {
  id: string;
  content: string;
  sender_type: string;
  sender_id: string | null;
  created_at: string;
  is_read: boolean | null;
}

const BloggerMessagesPage = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isPersian = i18n.language === "fa";

  const fetchMessages = useCallback(async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
        .order("created_at", { ascending: true });
      if (error) throw error;
      setMessages(data || []);
      await supabase.from("messages").update({ is_read: true }).eq("recipient_id", user.id).eq("is_read", false);
    } catch (error) {
      console.error("Error fetching messages:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) fetchMessages();
  }, [user, fetchMessages]);

  useEffect(() => {
    if (!user) return;
    const channel = supabase.channel("blogger-messages").on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `recipient_id=eq.${user.id}` }, (payload) => {
      const newMsg = payload.new as Message;
      setMessages(prev => [...prev, newMsg]);
      supabase.from("messages").update({ is_read: true }).eq("id", newMsg.id);
    }).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!user) return;
    const validationResult = chatMessageSchema.safeParse({ content: newMessage });
    if (!validationResult.success) {
      toast.error(validationResult.error.errors[0]?.message || t("invalid_message"));
      return;
    }
    setSending(true);
    try {
      const { data, error } = await supabase.from("messages").insert({ content: validationResult.data.content, sender_id: user.id, sender_type: "blogger", subject: "support_chat", is_read: false }).select().single();
      if (error) throw error;
      setMessages(prev => [...prev, data]);
      setNewMessage("");
      toast.success(t("message_sent"));
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error(t("send_error"));
    } finally {
      setSending(false);
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString(isPersian ? "fa-IR" : "en-US", { hour: "2-digit", minute: "2-digit" });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      <Helmet>
        <title>{t("box_messages_title")} | {t("blogger_panel")}</title>
        <meta name="description" content={t("box_messages_desc")} />
      </Helmet>
      <div className="min-h-screen bg-background flex flex-col">
        <DashboardHeader title={t("box_messages_title")} showBack />
        <main className="flex-1 container mx-auto px-4 py-4 flex flex-col max-w-3xl">
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 mb-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 flex items-center justify-center border-2 border-emerald-500">
              <Shield className="w-7 h-7 text-emerald-500" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">{t("admin_support")}</h2>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-sm text-green-500">{t("online")}</span>
              </div>
            </div>
          </div>
          <div className="flex-1 bg-card/50 border border-border/50 rounded-2xl overflow-hidden flex flex-col min-h-[400px] max-h-[500px]">
            {loading ? (
              <div className="flex-1 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
              </div>
            ) : (
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  <div className="flex justify-end">
                    <div className="max-w-[70%] p-4 rounded-2xl bg-muted/50 border border-muted-foreground/20 rounded-bl-sm">
                      <p className="text-foreground">{t("welcome_message")}</p>
                      <span className="text-xs text-muted-foreground mt-2 block text-left">{t("admin_support")}</span>
                    </div>
                  </div>
                  {messages.map((message) => (
                    <div key={message.id} className={cn("flex", message.sender_id === user?.id ? (isPersian ? "justify-start" : "justify-end") : (isPersian ? "justify-end" : "justify-start"))}>
                      <div className={cn("max-w-[70%] p-4 rounded-2xl", message.sender_id === user?.id ? "bg-emerald-500/20 border border-emerald-500/30 rounded-br-sm" : "bg-muted/50 border border-muted-foreground/20 rounded-bl-sm")}>
                        <p className="text-foreground">{message.content}</p>
                        <span className="text-xs text-muted-foreground mt-2 block text-left">{formatTime(message.created_at)}</span>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>
            )}
          </div>
          <div className="bg-card/50 border border-border/50 rounded-2xl p-4 mt-4">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <Input value={newMessage} onChange={(e) => setNewMessage(e.target.value)} onKeyPress={handleKeyPress} placeholder={t("type_message")} className="flex-1 bg-background/50 border-border/50 focus:border-emerald-500" disabled={sending} maxLength={VALIDATION_LIMITS.messages.contentMax} />
                <Button onClick={handleSendMessage} disabled={!newMessage.trim() || sending} className="bg-emerald-500 hover:bg-emerald-600 text-white px-6">
                  {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                </Button>
              </div>
              <span className="text-xs text-muted-foreground text-left">{newMessage.length}/{VALIDATION_LIMITS.messages.contentMax}</span>
            </div>
          </div>
        </main>
      </div>
    </>
  );
};

export default BloggerMessagesPage;
