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
    Clock
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

interface ChatPartner {
    id: string;
    name: string;
    type: "business" | "blogger";
    lastMessage: string;
    lastMessageTime: string;
    unreadCount: number;
}

interface Message {
    id: string;
    content: string;
    sender_id: string;
    recipient_id: string;
    sender_type: string;
    created_at: string;
    is_read: boolean;
}

export default function AdminSupportPage() {
    const { user } = useAuth();
    const [partners, setPartners] = useState<ChatPartner[]>([]);
    const [selectedPartner, setSelectedPartner] = useState<ChatPartner | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    const messagesEndRef = useRef<HTMLDivElement>(null);

    const fetchPartners = useCallback(async () => {
        try {
            // Logic to find all unique users who messaged admin (recipient_id is null or subject is support)
            // Actually, in this system, admin support messages have subject="support_chat"
            const { data: rawMessages, error } = await supabase
                .from("messages")
                .select("*")
                .eq("subject", "support_chat")
                .order("created_at", { ascending: false });

            if (error) throw error;

            const partnerMap = new Map<string, ChatPartner>();

            for (const msg of rawMessages) {
                const partnerId = msg.sender_type === "admin" ? msg.recipient_id : msg.sender_id;
                if (!partnerId) continue;

                if (!partnerMap.has(partnerId)) {
                    // Placeholder name until we fetch profile
                    partnerMap.set(partnerId, {
                        id: partnerId,
                        name: "بارگذاری...",
                        type: msg.sender_type === "admin" ? "business" : (msg.sender_type as any), // Fallback
                        lastMessage: msg.content,
                        lastMessageTime: msg.created_at,
                        unreadCount: (msg.sender_type !== "admin" && !msg.is_read) ? 1 : 0
                    });
                } else if (msg.sender_type !== "admin" && !msg.is_read) {
                    const p = partnerMap.get(partnerId)!;
                    p.unreadCount++;
                }
            }

            const partnerList = Array.from(partnerMap.values());

            // Fetch names for all partners
            const enrichedPartners = await Promise.all(partnerList.map(async (p) => {
                // Try business profile first
                const { data: biz } = await supabase.from("business_profiles").select("business_name").eq("user_id", p.id).maybeSingle();
                if (biz) return { ...p, name: biz.business_name, type: "business" as const };

                // Try blogger profile
                const { data: blog } = await supabase.from("profiles").select("full_name").eq("user_id", p.id).maybeSingle();
                return { ...p, name: blog?.full_name || "کاربر ناشناس", type: "blogger" as const };
            }));

            setPartners(enrichedPartners);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchMessages = async (partnerId: string) => {
        try {
            const { data, error } = await supabase
                .from("messages")
                .select("*")
                .or(`and(sender_id.eq.${partnerId},recipient_id.is.null),and(sender_id.is.null,recipient_id.eq.${partnerId})`)
                .eq("subject", "support_chat")
                .order("created_at", { ascending: true });

            if (error) throw error;
            setMessages(data || []);

            // Mark as read
            await supabase
                .from("messages")
                .update({ is_read: true })
                .eq("sender_id", partnerId)
                .eq("is_read", false);

            // Update local partner list unread count
            setPartners(prev => prev.map(p => p.id === partnerId ? { ...p, unreadCount: 0 } : p));
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchPartners();
    }, [fetchPartners]);

    useEffect(() => {
        if (selectedPartner) {
            fetchMessages(selectedPartner.id);
        }
    }, [selectedPartner]);

    // Realtime
    useEffect(() => {
        const channel = supabase
            .channel("admin-support")
            .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: "subject=eq.support_chat" }, (payload) => {
                const newMsg = payload.new as Message;

                // If it's for currently selected partner
                if (selectedPartner && (newMsg.sender_id === selectedPartner.id || newMsg.recipient_id === selectedPartner.id)) {
                    setMessages(prev => [...prev, newMsg]);
                    if (newMsg.sender_id === selectedPartner.id) {
                        supabase.from("messages").update({ is_read: true }).eq("id", newMsg.id);
                    }
                }

                // Always refresh partners list to show latest message/unread count
                fetchPartners();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [selectedPartner, fetchPartners]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSendMessage = async () => {
        if (!selectedPartner || !newMessage.trim()) return;

        setSending(true);
        try {
            const { data, error } = await supabase
                .from("messages")
                .insert({
                    content: newMessage,
                    sender_id: null, // Admin sender
                    recipient_id: selectedPartner.id,
                    sender_type: "admin",
                    subject: "support_chat",
                    is_read: false
                })
                .select()
                .single();

            if (error) throw error;
            setMessages(prev => [...prev, data]);
            setNewMessage("");
        } catch (err) {
            toast.error("خطا در ارسال پیام");
        } finally {
            setSending(false);
        }
    };

    const formatTime = (dateStr: string) => {
        return new Date(dateStr).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" });
    };

    const filteredPartners = partners.filter(p => p.name.includes(searchQuery));

    return (
        <AdminDashboardLayout title="مرکز پشتیبانی و پیام‌ها">
            <div className="flex bg-card/50 border border-border/50 rounded-2xl overflow-hidden h-[calc(100vh-180px)]">
                {/* Sidebar: Partners List */}
                <div className="w-80 border-l border-border/50 flex flex-col bg-background/20">
                    <div className="p-4 border-b border-border/50">
                        <div className="relative">
                            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                                placeholder="جستجو در گفتگوها..."
                                className="pr-10 bg-background/50 border-border/30"
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>

                    <ScrollArea className="flex-1">
                        {loading ? (
                            <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" /></div>
                        ) : filteredPartners.length === 0 ? (
                            <div className="p-8 text-center text-muted-foreground text-sm">پیامی یافت نشد</div>
                        ) : (
                            <div className="divide-y divide-border/30">
                                {filteredPartners.map(p => (
                                    <button
                                        key={p.id}
                                        onClick={() => setSelectedPartner(p)}
                                        className={cn(
                                            "w-full p-4 flex gap-3 text-right hover:bg-primary/5 transition-colors",
                                            selectedPartner?.id === p.id && "bg-primary/10"
                                        )}
                                    >
                                        <div className="relative shrink-0">
                                            <div className={cn(
                                                "w-12 h-12 rounded-full flex items-center justify-center",
                                                p.type === "business" ? "bg-blue-500/10 text-blue-500" : "bg-primary/10 text-primary"
                                            )}>
                                                {p.type === "business" ? <Building2 className="w-6 h-6" /> : <UserIcon className="w-6 h-6" />}
                                            </div>
                                            {p.unreadCount > 0 && (
                                                <span className="absolute -top-1 -left-1 w-5 h-5 bg-primary text-primary-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
                                                    {p.unreadCount}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start mb-1">
                                                <span className="font-bold truncate text-foreground">{p.name}</span>
                                                <span className="text-[10px] text-muted-foreground whitespace-nowrap mr-2">
                                                    {formatTime(p.lastMessageTime)}
                                                </span>
                                            </div>
                                            <p className="text-xs text-muted-foreground truncate">{p.lastMessage}</p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </ScrollArea>
                </div>

                {/* Chat Area */}
                <div className="flex-1 flex flex-col bg-background/10">
                    {selectedPartner ? (
                        <>
                            {/* Header */}
                            <div className="p-4 border-b border-border/50 flex items-center justify-between bg-card/30">
                                <div className="flex items-center gap-3">
                                    <div className={cn(
                                        "w-10 h-10 rounded-full flex items-center justify-center",
                                        selectedPartner.type === "business" ? "bg-blue-500/10 text-blue-500" : "bg-primary/10 text-primary"
                                    )}>
                                        {selectedPartner.type === "business" ? <Building2 className="w-5 h-5" /> : <UserIcon className="w-5 h-5" />}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-foreground">{selectedPartner.name}</h3>
                                        <div className="flex items-center gap-1.5">
                                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                            <span className="text-[10px] text-green-500 font-medium">در حال گفتگو</span>
                                        </div>
                                    </div>
                                </div>
                                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                                    مشاهده پروفایل
                                </Button>
                            </div>

                            {/* Messages */}
                            <ScrollArea className="flex-1 p-6">
                                <div className="space-y-6">
                                    {messages.map((m) => (
                                        <div key={m.id} className={cn(
                                            "flex flex-col max-w-[80%]",
                                            m.sender_type === "admin" ? "mr-auto items-start" : "ml-auto items-end"
                                        )}>
                                            <div className={cn(
                                                "p-4 rounded-2xl shadow-sm text-sm leading-relaxed",
                                                m.sender_type === "admin"
                                                    ? "bg-primary/20 border border-primary/20 rounded-tr-none text-foreground"
                                                    : "bg-card/80 border border-border/50 rounded-tl-none text-foreground"
                                            )}>
                                                {m.content.startsWith("[تصویر]:") ? (
                                                    <img src={m.content.replace("[تصویر]:", "").trim()} alt="Attachment" className="max-w-xs rounded-lg cursor-pointer" onClick={() => window.open(m.content.replace("[تصویر]:", "").trim(), "_blank")} />
                                                ) : m.content.startsWith("[ویس]:") ? (
                                                    <div className="flex items-center gap-2">
                                                        <Mic className="w-4 h-4 text-primary" />
                                                        <span>پیام صوتی</span>
                                                        <a href={m.content.replace("[ویس]:", "").trim()} target="_blank" className="text-primary hover:underline">پخش</a>
                                                    </div>
                                                ) : (
                                                    m.content
                                                )}
                                            </div>
                                            <div className="flex items-center gap-2 mt-1.5 px-1">
                                                <span className="text-[10px] text-muted-foreground">{formatTime(m.created_at)}</span>
                                                {m.sender_type === "admin" && (
                                                    m.is_read ? <CheckCheck className="w-3 h-3 text-primary" /> : <Check className="w-3 h-3 text-muted-foreground" />
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                    <div ref={messagesEndRef} />
                                </div>
                            </ScrollArea>

                            {/* Input */}
                            <div className="p-4 border-t border-border/50 bg-card/30">
                                <div className="flex items-center gap-2">
                                    <Button variant="ghost" size="icon" className="shrink-0 text-muted-foreground hover:text-primary">
                                        <ImageIcon className="w-5 h-5" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="shrink-0 text-muted-foreground hover:text-primary">
                                        <Mic className="w-5 h-5" />
                                    </Button>
                                    <Input
                                        value={newMessage}
                                        onChange={e => setNewMessage(e.target.value)}
                                        onKeyDown={e => e.key === "Enter" && handleSendMessage()}
                                        placeholder="پیام خود را بنویسید..."
                                        className="flex-1 bg-background/50 border-border/30 focus:border-primary"
                                        disabled={sending}
                                    />
                                    <Button
                                        onClick={handleSendMessage}
                                        disabled={!newMessage.trim() || sending}
                                        className="bg-primary hover:bg-primary/90 text-primary-foreground px-6"
                                    >
                                        {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                                    </Button>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
                            <div className="w-24 h-24 rounded-full bg-primary/5 flex items-center justify-center mb-6">
                                <MessageSquare className="w-12 h-12 text-primary/40" />
                            </div>
                            <h3 className="text-xl font-bold text-foreground mb-2">به مرکز پیام‌ها خوش آمدید</h3>
                            <p className="text-muted-foreground max-w-sm">
                                برای شروع گفتگو و پاسخگویی به درخواست‌های بیزینس‌ها و اینفلوئنسرها، یک گفتگو را از سمت راست انتخاب کنید.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </AdminDashboardLayout>
    );
}
