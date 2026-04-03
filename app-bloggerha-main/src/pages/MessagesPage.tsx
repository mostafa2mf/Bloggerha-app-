import { useState, useEffect } from "react";
import { Send, Inbox, Search, User, Clock, Check, CheckCheck, MessageSquare, Plus } from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import DashboardBackground from "@/components/DashboardBackground";
import FloatingChat from "@/components/FloatingChat";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns-jalali";
import { faIR } from "date-fns-jalali/locale";
import { messageSchema, VALIDATION_LIMITS } from "@/lib/validations";

interface Message {
  id: string;
  sender_id: string | null;
  recipient_id: string | null;
  sender_type: string;
  subject: string | null;
  content: string;
  is_read: boolean | null;
  created_at: string;
  sender_name?: string;
}

// Sample messages for demo
const sampleMessages: Message[] = [
  {
    id: "sample-1",
    sender_id: "business-1",
    recipient_id: "user-1",
    sender_type: "business",
    subject: "دعوت به همکاری - رستوران لاپینو",
    content: "سلام عزیز! ما از محتوای شما خیلی خوشمان آمده و می‌خواهیم شما را به رستوران خود دعوت کنیم. آیا امکان همکاری وجود دارد؟",
    is_read: false,
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    sender_name: "رستوران لاپینو"
  },
  {
    id: "sample-2",
    sender_id: "business-2",
    recipient_id: "user-1",
    sender_type: "business",
    subject: "پیشنهاد ویژه کافه لمیز",
    content: "با سلام، ما یک رویداد ویژه برای اینفلوئنسرها داریم و خوشحال می‌شویم شما هم در این رویداد شرکت کنید.",
    is_read: true,
    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    sender_name: "کافه لمیز"
  },
  {
    id: "sample-3",
    sender_id: "admin",
    recipient_id: "user-1",
    sender_type: "admin",
    subject: "خوش آمدید به بلاگرها!",
    content: "سلام و خوش آمدید به پلتفرم بلاگرها! ما خوشحالیم که به جمع ما پیوستید. اگر سوالی دارید با ما در تماس باشید.",
    is_read: true,
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    sender_name: "تیم پشتیبانی"
  },
];

const MessagesPage = () => {
  const { user, role } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [newMessage, setNewMessage] = useState({ recipient: "", subject: "", content: "" });
  const [sending, setSending] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchMessages();
    
    if (user) {
      const channel = supabase
        .channel('messages-updates')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'messages',
          },
          () => {
            fetchMessages();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user?.id]);

  const fetchMessages = async () => {
    if (!user) {
      setMessages(sampleMessages);
      setLoading(false);
      return;
    }

    try {
      const { data: received, error: receivedError } = await supabase
        .from('messages')
        .select('*')
        .eq('recipient_id', user.id)
        .order('created_at', { ascending: false });

      if (receivedError) throw receivedError;

      const { data: sent, error: sentError } = await supabase
        .from('messages')
        .select('*')
        .eq('sender_id', user.id)
        .order('created_at', { ascending: false });

      if (sentError) throw sentError;

      const allMessages = [...(received || []), ...(sent || [])];
      allMessages.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      
      if (allMessages.length === 0) {
        setMessages(sampleMessages);
      } else {
        setMessages(allMessages);
      }
    } catch (error: any) {
      console.error("Error fetching messages:", error);
      setMessages(sampleMessages);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!user) return;

    // Validate form data with zod
    const validationResult = messageSchema.safeParse(newMessage);
    
    if (!validationResult.success) {
      const fieldErrors: Record<string, string> = {};
      validationResult.error.errors.forEach((err) => {
        const field = err.path[0] as string;
        fieldErrors[field] = err.message;
      });
      setErrors(fieldErrors);
      toast({
        title: "خطا",
        description: validationResult.error.errors[0]?.message || "لطفاً خطاها را برطرف کنید",
        variant: "destructive",
      });
      return;
    }

    setErrors({});
    setSending(true);
    try {
      const { error } = await supabase.from('messages').insert({
        sender_id: user.id,
        sender_type: role || 'user',
        recipient_id: validationResult.data.recipient || null,
        subject: validationResult.data.subject || null,
        content: validationResult.data.content,
      });

      if (error) throw error;

      toast({
        title: "پیام ارسال شد",
        description: "پیام شما با موفقیت ارسال شد",
      });

      setNewMessage({ recipient: "", subject: "", content: "" });
      setComposeOpen(false);
      fetchMessages();
    } catch (error: any) {
      toast({
        title: "خطا در ارسال",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  };

  const markAsRead = async (messageId: string) => {
    if (messageId.startsWith("sample-")) {
      setMessages(prev => prev.map(m => m.id === messageId ? { ...m, is_read: true } : m));
      return;
    }
    try {
      await supabase
        .from('messages')
        .update({ is_read: true })
        .eq('id', messageId);
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const inboxMessages = messages.filter(m => m.recipient_id === user?.id || m.id.startsWith("sample-"));
  const sentMessages = messages.filter(m => m.sender_id === user?.id && !m.id.startsWith("sample-"));

  const filteredInbox = inboxMessages.filter(m =>
    m.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.sender_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredSent = sentMessages.filter(m =>
    m.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const unreadCount = inboxMessages.filter(m => !m.is_read).length;

  const MessageCard = ({ message, isSent }: { message: Message; isSent: boolean }) => (
    <Card
      className={`p-3 sm:p-4 cursor-pointer transition-all hover:border-primary/50 hover:shadow-lg ${
        !isSent && !message.is_read ? 'bg-primary/5 border-primary/30' : 'bg-card/50'
      }`}
      onClick={() => {
        setSelectedMessage(message);
        if (!isSent && !message.is_read) {
          markAsRead(message.id);
        }
      }}
    >
      <div className="flex items-start justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-medium text-foreground text-sm sm:text-base truncate">
                {isSent ? 'شما' : message.sender_name || message.sender_type}
              </span>
              {!isSent && !message.is_read && (
                <Badge className="bg-primary text-primary-foreground text-xs">جدید</Badge>
              )}
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground line-clamp-1">
              {message.subject || 'بدون موضوع'}
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {format(new Date(message.created_at), 'HH:mm', { locale: faIR })}
          </span>
          <span className="text-xs text-muted-foreground">
            {format(new Date(message.created_at), 'd MMM', { locale: faIR })}
          </span>
          {isSent && (
            message.is_read ? (
              <CheckCheck className="w-4 h-4 text-primary" />
            ) : (
              <Check className="w-4 h-4 text-muted-foreground" />
            )
          )}
        </div>
      </div>
      <p className="mt-2 text-xs sm:text-sm text-muted-foreground line-clamp-2">
        {message.content}
      </p>
    </Card>
  );

  return (
    <>
      <Helmet>
        <title>پیام‌ها | داشبورد</title>
        <meta name="description" content="مشاهده و ارسال پیام" />
      </Helmet>
      <div className="min-h-screen bg-background relative">
        <DashboardBackground />
        <DashboardHeader title="پیام‌ها" showBack />

        <main className="container mx-auto px-3 sm:px-4 py-6 sm:py-8 max-w-4xl relative z-10">
          {/* Header Actions */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-6">
            <div className="relative flex-grow">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 sm:w-5 h-4 sm:h-5 text-muted-foreground" />
              <Input
                placeholder="جستجو در پیام‌ها..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-9 sm:pr-10 bg-card/50 border-primary/30 h-10 text-sm"
              />
            </div>
            <Dialog open={composeOpen} onOpenChange={setComposeOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground h-10 text-sm">
                  <Plus className="w-4 h-4 ml-2" />
                  پیام جدید
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg bg-card/95 backdrop-blur-xl border-primary/20">
                <DialogHeader>
                  <DialogTitle>ارسال پیام جدید</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div>
                    <Input
                      placeholder="موضوع"
                      value={newMessage.subject}
                      onChange={(e) => {
                        setNewMessage({ ...newMessage, subject: e.target.value });
                        if (errors.subject) setErrors({ ...errors, subject: "" });
                      }}
                      maxLength={VALIDATION_LIMITS.messages.subjectMax}
                      className={`bg-card/50 border-primary/30 ${errors.subject ? "border-destructive" : ""}`}
                    />
                    {errors.subject && <p className="text-sm text-destructive mt-1">{errors.subject}</p>}
                    <p className="text-xs text-muted-foreground mt-1">{(newMessage.subject || "").length}/{VALIDATION_LIMITS.messages.subjectMax}</p>
                  </div>
                  <div>
                    <Textarea
                      placeholder="متن پیام..."
                      value={newMessage.content}
                      onChange={(e) => {
                        setNewMessage({ ...newMessage, content: e.target.value });
                        if (errors.content) setErrors({ ...errors, content: "" });
                      }}
                      maxLength={VALIDATION_LIMITS.messages.contentMax}
                      className={`min-h-32 bg-card/50 border-primary/30 ${errors.content ? "border-destructive" : ""}`}
                    />
                    {errors.content && <p className="text-sm text-destructive mt-1">{errors.content}</p>}
                    <p className="text-xs text-muted-foreground mt-1">{newMessage.content.length}/{VALIDATION_LIMITS.messages.contentMax}</p>
                  </div>
                  <Button
                    onClick={sendMessage}
                    disabled={sending || !newMessage.content.trim()}
                    className="w-full bg-primary text-primary-foreground"
                  >
                    <Send className="w-4 h-4 ml-2" />
                    {sending ? "در حال ارسال..." : "ارسال پیام"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Messages Tabs */}
          <Tabs defaultValue="inbox" className="w-full">
            <TabsList className="w-full grid grid-cols-2 mb-6 bg-card/50 backdrop-blur-xl border border-primary/20 h-auto p-1">
              <TabsTrigger value="inbox" className="gap-1.5 sm:gap-2 text-xs sm:text-sm py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Inbox className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                صندوق ورودی
                {unreadCount > 0 && (
                  <Badge className="bg-destructive text-destructive-foreground text-xs px-1.5 py-0.5 min-w-[20px] flex items-center justify-center">
                    {unreadCount}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="sent" className="gap-1.5 sm:gap-2 text-xs sm:text-sm py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                ارسال شده
              </TabsTrigger>
            </TabsList>

            <TabsContent value="inbox">
              <ScrollArea className="h-[60vh]">
                <div className="space-y-3">
                  {loading ? (
                    <div className="text-center py-8 text-muted-foreground">
                      در حال بارگذاری...
                    </div>
                  ) : filteredInbox.length === 0 ? (
                    <div className="text-center py-16">
                      <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                        <MessageSquare className="w-10 h-10 text-primary/40" />
                      </div>
                      <h3 className="text-lg font-bold text-foreground mb-2">پیامی یافت نشد</h3>
                      <p className="text-muted-foreground text-sm">صندوق ورودی شما خالی است</p>
                    </div>
                  ) : (
                    filteredInbox.map((message) => (
                      <MessageCard key={message.id} message={message} isSent={false} />
                    ))
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="sent">
              <ScrollArea className="h-[60vh]">
                <div className="space-y-3">
                  {loading ? (
                    <div className="text-center py-8 text-muted-foreground">
                      در حال بارگذاری...
                    </div>
                  ) : filteredSent.length === 0 ? (
                    <div className="text-center py-16">
                      <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                        <Send className="w-10 h-10 text-primary/40" />
                      </div>
                      <h3 className="text-lg font-bold text-foreground mb-2">پیامی ارسال نشده</h3>
                      <p className="text-muted-foreground text-sm">هنوز پیامی ارسال نکرده‌اید</p>
                    </div>
                  ) : (
                    filteredSent.map((message) => (
                      <MessageCard key={message.id} message={message} isSent={true} />
                    ))
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>

          {/* Message Detail Dialog */}
          <Dialog open={!!selectedMessage} onOpenChange={() => setSelectedMessage(null)}>
            <DialogContent className="sm:max-w-lg bg-card/95 backdrop-blur-xl border-primary/20 max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-lg sm:text-xl">{selectedMessage?.subject || 'بدون موضوع'}</DialogTitle>
              </DialogHeader>
              <div className="mt-4">
                <div className="flex items-center gap-3 mb-4 p-3 bg-primary/5 rounded-xl border border-primary/10">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 text-primary" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="font-medium text-foreground text-sm block">
                      {selectedMessage?.sender_id === user?.id ? 'شما' : selectedMessage?.sender_name || selectedMessage?.sender_type}
                    </span>
                    <p className="text-xs text-muted-foreground">
                      {selectedMessage && format(new Date(selectedMessage.created_at), 'HH:mm - d MMMM yyyy', { locale: faIR })}
                    </p>
                  </div>
                </div>
                <div className="p-4 bg-card/50 rounded-lg border border-primary/20">
                  <p className="text-foreground whitespace-pre-wrap text-sm sm:text-base leading-relaxed">
                    {selectedMessage?.content}
                  </p>
                </div>
                <div className="mt-4">
                  <Button 
                    variant="outline" 
                    className="w-full border-primary/30 text-primary hover:bg-primary/10"
                    onClick={() => setSelectedMessage(null)}
                  >
                    بستن
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </main>

        <FloatingChat />
      </div>
    </>
  );
};

export default MessagesPage;