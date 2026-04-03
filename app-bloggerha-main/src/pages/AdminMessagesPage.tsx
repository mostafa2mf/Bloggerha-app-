import { useState, useEffect, useRef } from "react";
import { MessageSquare, Search, Trash2, Reply, Users, Building2, MessagesSquare, Loader2, Send, Headphones } from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { chatMessageSchema, VALIDATION_LIMITS } from "@/lib/validations";
import { useTranslation } from "react-i18next";

interface Message {
  id: string;
  sender_id: string | null;
  recipient_id: string | null;
  sender_type: string;
  subject: string | null;
  content: string;
  is_read: boolean;
  created_at: string;
}

const AdminMessagesPage = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [replyText, setReplyText] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [selectedChatUser, setSelectedChatUser] = useState<string | null>(null);
  const [sendingReply, setSendingReply] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchMessages = async () => {
    try {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setMessages(data || []);
    } catch (error) {
      console.error("Error fetching messages:", error);
      toast({ title: t("error"), description: t("error_loading_reviews"), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();

    const channel = supabase
      .channel("messages-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, () => {
        fetchMessages();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Load chat conversation when selecting a support message
  useEffect(() => {
    if (selectedChatUser) {
      const loadChatMessages = async () => {
        const { data } = await supabase
          .from("messages")
          .select("*")
          .eq("subject", "support_chat")
          .or(`sender_id.eq.${selectedChatUser},recipient_id.eq.${selectedChatUser}`)
          .order("created_at", { ascending: true });

        setChatMessages(data || []);
      };
      loadChatMessages();
    }
  }, [selectedChatUser, messages]);

  // Scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const filterByType = (type: string) => {
    if (type === "all") return messages;
    if (type === "support") return messages.filter((m) => m.subject === "support_chat");
    return messages.filter((m) => m.sender_type === type);
  };

  const filteredMessages = filterByType(activeTab).filter(
    (m) =>
      (m.subject?.toLowerCase().includes(searchQuery.toLowerCase()) || false) ||
      m.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Get unique support chat users
  const getSupportChatUsers = () => {
    const supportMessages = messages.filter(m => m.subject === "support_chat" && m.sender_type === "user");
    const uniqueUsers = new Map<string, Message>();
    supportMessages.forEach(m => {
      if (m.sender_id && !uniqueUsers.has(m.sender_id)) {
        uniqueUsers.set(m.sender_id, m);
      }
    });
    return Array.from(uniqueUsers.values());
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await supabase.from("messages").update({ is_read: true }).eq("id", id);
      fetchMessages();
    } catch (error) {
      console.error("Error marking as read:", error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from("messages").delete().eq("id", id);
      if (error) throw error;
      setSelectedMessage(null);
      toast({ title: t("delete_success"), description: t("delete_message_success") });
      fetchMessages();
    } catch (error) {
      console.error("Error deleting message:", error);
      toast({ title: t("error"), description: t("error_deleting_message"), variant: "destructive" });
    }
  };

  const handleReply = async () => {
    if (!selectedMessage || !user) return;

    // Validate with zod
    const validationResult = chatMessageSchema.safeParse({ content: replyText });

    if (!validationResult.success) {
      toast({ title: t("error"), description: t("invalid_message"), variant: "destructive" });
      return;
    }

    setSendingReply(true);
    try {
      const { error } = await supabase.from("messages").insert({
        sender_id: user.id,
        content: validationResult.data.content,
        sender_type: "admin",
        recipient_id: selectedMessage.sender_id,
        subject: selectedMessage.subject,
        is_read: false,
      });

      if (error) throw error;

      toast({ title: t("login_success"), description: t("reply_sent_success") });
      setReplyText("");
      setSelectedMessage(null);
      fetchMessages();
    } catch (error) {
      console.error("Error sending reply:", error);
      toast({ title: t("error"), description: t("error_sending_reply"), variant: "destructive" });
    } finally {
      setSendingReply(false);
    }
  };

  const handleChatReply = async () => {
    if (!selectedChatUser || !user) return;

    // Validate with zod
    const validationResult = chatMessageSchema.safeParse({ content: replyText });

    if (!validationResult.success) {
      toast({ title: t("error"), description: t("invalid_message"), variant: "destructive" });
      return;
    }

    setSendingReply(true);
    try {
      const { error } = await supabase.from("messages").insert({
        sender_id: user.id,
        content: validationResult.data.content,
        sender_type: "admin",
        recipient_id: selectedChatUser,
        subject: "support_chat",
        is_read: false,
      });

      if (error) throw error;

      setReplyText("");
      fetchMessages();
    } catch (error) {
      console.error("Error sending reply:", error);
      toast({ title: t("error"), description: t("error_sending_reply"), variant: "destructive" });
    } finally {
      setSendingReply(false);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "blogger": return <Users className="w-4 h-4" />;
      case "business": return <Building2 className="w-4 h-4" />;
      case "landing": return <MessagesSquare className="w-4 h-4" />;
      case "user": return <Headphones className="w-4 h-4" />;
      default: return <MessageSquare className="w-4 h-4" />;
    }
  };

  const getTypeBadge = (type: string, subject: string | null) => {
    if (subject === "support_chat") {
      return <Badge className="bg-emerald-500/20 text-emerald-600 border-emerald-500/30">{t("support_chat")}</Badge>;
    }
    switch (type) {
      case "blogger": return <Badge className="bg-amber-500/20 text-amber-600 border-amber-500/30">{t("blogger_label")}</Badge>;
      case "business": return <Badge className="bg-blue-500/20 text-blue-600 border-blue-500/30">{t("brand_label")}</Badge>;
      case "landing": return <Badge className="bg-purple-500/20 text-purple-600 border-purple-500/30">{t("landing")}</Badge>;
      default: return null;
    }
  };

  const unreadCount = (type: string) => {
    if (type === "all") return messages.filter((m) => !m.is_read).length;
    if (type === "support") return messages.filter((m) => m.subject === "support_chat" && !m.is_read).length;
    return messages.filter((m) => m.sender_type === type && !m.is_read).length;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{t("manage_messages_title")}</title>
      </Helmet>
      <div className="min-h-screen bg-background">
        <DashboardHeader title={t("manage_messages")} showBack />

        <main className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-primary">{messages.length}</div>
                <div className="text-sm text-muted-foreground">{t("total_reviews")}</div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border-emerald-500/20">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-emerald-500">{filterByType("support").length}</div>
                <div className="text-sm text-muted-foreground">{t("support_chat")}</div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-amber-500/10 to-amber-500/5 border-amber-500/20">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-amber-500">{filterByType("blogger").length}</div>
                <div className="text-sm text-muted-foreground">{t("bloggers")}</div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-500">{filterByType("business").length}</div>
                <div className="text-sm text-muted-foreground">{t("businesses")}</div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-purple-500/10 to-purple-500/5 border-purple-500/20">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-purple-500">{filterByType("landing").length}</div>
                <div className="text-sm text-muted-foreground">{t("landing")}</div>
              </CardContent>
            </Card>
          </div>

          <div className="relative mb-6">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              placeholder={t("search")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid grid-cols-5 w-full max-w-xl">
              <TabsTrigger value="all" className="relative">
                {t("all")}
                {unreadCount("all") > 0 && (
                  <Badge className="absolute -top-2 -left-2 h-5 w-5 p-0 flex items-center justify-center text-xs" variant="destructive">
                    {unreadCount("all")}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="support" className="relative">
                {t("support_chat")}
                {unreadCount("support") > 0 && (
                  <Badge className="absolute -top-2 -left-2 h-5 w-5 p-0 flex items-center justify-center text-xs" variant="destructive">
                    {unreadCount("support")}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="blogger" className="relative">
                {t("bloggers")}
                {unreadCount("blogger") > 0 && (
                  <Badge className="absolute -top-2 -left-2 h-5 w-5 p-0 flex items-center justify-center text-xs" variant="destructive">
                    {unreadCount("blogger")}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="business" className="relative">
                {t("businesses")}
                {unreadCount("business") > 0 && (
                  <Badge className="absolute -top-2 -left-2 h-5 w-5 p-0 flex items-center justify-center text-xs" variant="destructive">
                    {unreadCount("business")}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="landing" className="relative">
                {t("landing")}
                {unreadCount("landing") > 0 && (
                  <Badge className="absolute -top-2 -left-2 h-5 w-5 p-0 flex items-center justify-center text-xs" variant="destructive">
                    {unreadCount("landing")}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>

            {/* Support Chat Tab - Special UI */}
            {activeTab === "support" && (
              <TabsContent value="support">
                <div className="grid md:grid-cols-3 gap-4">
                  {/* User List */}
                  <div className="md:col-span-1 space-y-2">
                    <h3 className="font-semibold mb-3">{t("online_users")}</h3>
                    {getSupportChatUsers().length === 0 ? (
                      <Card className="p-4 text-center text-muted-foreground">
                        {t("no_chats_found")}
                      </Card>
                    ) : (
                      getSupportChatUsers().map((msg) => (
                        <Card
                          key={msg.sender_id}
                          className={`p-3 cursor-pointer transition-all hover:shadow-md ${selectedChatUser === msg.sender_id ? "border-primary bg-primary/5" : ""
                            }`}
                          onClick={() => {
                            setSelectedChatUser(msg.sender_id);
                            // Mark all messages from this user as read
                            messages
                              .filter(m => m.sender_id === msg.sender_id && !m.is_read)
                              .forEach(m => handleMarkAsRead(m.id));
                          }}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white">
                              <Headphones className="w-5 h-5" />
                            </div>
                            <div className="flex-1">
                              <div className="font-medium text-sm">{t("user_id_label", { id: msg.sender_id?.slice(0, 6) })}</div>
                              <div className="text-xs text-muted-foreground line-clamp-1">{msg.content}</div>
                            </div>
                            {messages.filter(m => m.sender_id === msg.sender_id && !m.is_read).length > 0 && (
                              <Badge variant="destructive" className="h-5 w-5 p-0 flex items-center justify-center">
                                {messages.filter(m => m.sender_id === msg.sender_id && !m.is_read).length}
                              </Badge>
                            )}
                          </div>
                        </Card>
                      ))
                    )}
                  </div>

                  {/* Chat Window */}
                  <div className="md:col-span-2">
                    {selectedChatUser ? (
                      <Card className="h-[500px] flex flex-col">
                        <div className="p-4 border-b bg-gradient-to-r from-emerald-500 to-teal-600 rounded-t-lg">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white">
                              <Headphones className="w-5 h-5" />
                            </div>
                            <div>
                              <div className="font-semibold text-white">{t("user_id_label", { id: selectedChatUser.slice(0, 6) })}</div>
                              <div className="text-xs text-white/80">{t("support_chat")}</div>
                            </div>
                          </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                          {chatMessages.map((msg) => (
                            <div
                              key={msg.id}
                              className={`max-w-[80%] rounded-lg p-3 ${msg.sender_type === "admin"
                                  ? "bg-primary/20 mr-auto"
                                  : "bg-muted/50 ml-auto"
                                }`}
                            >
                              <p className="text-sm">{msg.content}</p>
                              <span className="text-xs text-muted-foreground block mt-1">
                                {new Date(msg.created_at).toLocaleTimeString(i18n.language === "fa" ? "fa-IR" : "en-US", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </div>
                          ))}
                          <div ref={messagesEndRef} />
                        </div>

                        <div className="p-4 border-t">
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              handleChatReply();
                            }}
                            className="flex gap-2"
                          >
                            <Input
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              placeholder={t("type_reply")}
                              disabled={sendingReply}
                            />
                            <Button type="submit" disabled={sendingReply || !replyText.trim()}>
                              <Send className="w-4 h-4" />
                            </Button>
                          </form>
                        </div>
                      </Card>
                    ) : (
                      <Card className="h-[500px] flex items-center justify-center text-muted-foreground">
                        {t("no_chat_selected")}
                      </Card>
                    )}
                  </div>
                </div>
              </TabsContent>
            )}

            {/* Other Tabs - Original List UI */}
            {activeTab !== "support" && (
              <TabsContent value={activeTab}>
                <div className="grid gap-4">
                  {filteredMessages.map((message) => (
                    <Card
                      key={message.id}
                      className={`hover:shadow-lg transition-all cursor-pointer ${!message.is_read ? "border-r-4 border-r-primary" : ""}`}
                      onClick={() => {
                        setSelectedMessage(message);
                        handleMarkAsRead(message.id);
                      }}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-primary-foreground">
                              {getTypeIcon(message.sender_type)}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h3 className={`font-semibold ${!message.is_read ? "text-primary" : ""}`}>
                                  {message.subject || t("no_subject")}
                                </h3>
                                {getTypeBadge(message.sender_type, message.subject)}
                                {!message.is_read && <Badge variant="destructive" className="text-xs">{t("new_msg_badge")}</Badge>}
                              </div>
                              <p className="text-sm text-muted-foreground line-clamp-1">{message.content}</p>
                            </div>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {new Date(message.created_at).toLocaleDateString(i18n.language === "fa" ? "fa-IR" : "en-US")}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}

                  {filteredMessages.length === 0 && (
                    <Card className="p-8 text-center">
                      <div className="text-muted-foreground">{t("no_chats_found")}</div>
                    </Card>
                  )}
                </div>
              </TabsContent>
            )}
          </Tabs>
        </main>

        {/* Message Detail Dialog */}
        <Dialog open={!!selectedMessage} onOpenChange={() => setSelectedMessage(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{t("details")}</DialogTitle>
            </DialogHeader>
            {selectedMessage && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-primary-foreground">
                    {getTypeIcon(selectedMessage.sender_type)}
                  </div>
                  <div>
                    <h3 className="font-semibold">{selectedMessage.subject || t("no_subject")}</h3>
                    {getTypeBadge(selectedMessage.sender_type, selectedMessage.subject)}
                  </div>
                </div>

                <div className="p-4 bg-muted/50 rounded-lg">
                  <p>{selectedMessage.content}</p>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">{t("reply")}:</label>
                  <Textarea
                    placeholder={t("type_reply")}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    rows={4}
                  />
                </div>

                <div className="flex gap-2">
                  <Button className="flex-1" onClick={handleReply} disabled={sendingReply}>
                    <Reply className="w-4 h-4 ml-2" />
                    {t("send_reply")}
                  </Button>
                  <Button variant="destructive" onClick={() => handleDelete(selectedMessage.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
};

export default AdminMessagesPage;
