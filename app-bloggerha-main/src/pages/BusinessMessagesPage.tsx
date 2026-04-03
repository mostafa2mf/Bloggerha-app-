import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Shield, Loader2, Image, Mic, X, Square, Play, Pause } from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import AuthRequired from "@/components/AuthRequired";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTranslation } from "react-i18next";
import { chatMessageSchema, VALIDATION_LIMITS } from "@/lib/validations";

interface Message {
  id: string;
  content: string;
  sender_type: string;
  sender_id: string | null;
  created_at: string;
  is_read: boolean | null;
}

const BusinessMessagesPage = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const { t } = useTranslation();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const fetchMessages = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
        .order("created_at", { ascending: true });

      if (error) throw error;
      setMessages(data || []);

      // Mark received messages as read
      await supabase
        .from("messages")
        .update({ is_read: true })
        .eq("recipient_id", user.id)
        .eq("is_read", false);
    } catch (error) {
      console.error("Error fetching messages:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    fetchMessages();
  }, [user, fetchMessages]);

  // Realtime subscription
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel("business-messages")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `recipient_id=eq.${user.id}`,
        },
        (payload) => {
          const newMsg = payload.new as Message;
          setMessages(prev => [...prev, newMsg]);

          // Mark as read
          supabase
            .from("messages")
            .update({ is_read: true })
            .eq("id", newMsg.id);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (content?: string) => {
    if (!user) return;

    const messageContent = content || newMessage;

    // Validate with zod
    const validationResult = chatMessageSchema.safeParse({ content: messageContent });
    if (!validationResult.success) {
      toast.error(t("invalid_message"));
      return;
    }

    setSending(true);
    try {
      const { data, error } = await supabase
        .from("messages")
        .insert({
          content: validationResult.data.content,
          sender_id: user.id,
          sender_type: "business",
          subject: "support_chat",
          is_read: false,
        })
        .select()
        .single();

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

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (!file.type.startsWith("image/")) {
      toast.error(t("only_images_allowed"));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error(t("max_file_size_error"));
      return;
    }

    setUploading(true);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("profile-images")
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("profile-images")
        .getPublicUrl(fileName);

      // Send image URL as message
      await handleSendMessage(`[تصویر]: ${publicUrl}`);
      toast.success(t("image_sent"));
    } catch (error) {
      console.error("Error uploading image:", error);
      toast.error(t("upload_error"));
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach(track => track.stop());
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        await uploadVoice(audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (error) {
      console.error("Error accessing microphone:", error);
      toast.error(t("mic_access_error"));
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
    }
  };

  const uploadVoice = async (audioBlob: Blob) => {
    if (!user) return;

    setUploading(true);
    try {
      const fileName = `${user.id}/${Date.now()}-voice.webm`;

      const { error: uploadError } = await supabase.storage
        .from("profile-images")
        .upload(fileName, audioBlob);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("profile-images")
        .getPublicUrl(fileName);

      // Send voice URL as message
      await handleSendMessage(`[ویس]: ${publicUrl}`);
      toast.success(t("voice_sent"));
    } catch (error) {
      console.error("Error uploading voice:", error);
      toast.error(t("upload_error"));
    } finally {
      setUploading(false);
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" });
  };

  const formatRecordingTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const playAudio = (url: string) => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const audio = new Audio(url);
    audioRef.current = audio;
    audio.play();
    setPlayingAudio(url);
    audio.onended = () => setPlayingAudio(null);
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setPlayingAudio(null);
    }
  };

  const renderMessageContent = (content: string) => {
    if (content.startsWith("[تصویر]:")) {
      const url = content.replace("[تصویر]:", "").trim();
      return (
        <img
          src={url}
          alt="تصویر ارسالی"
          className="max-w-full rounded-lg max-h-48 object-cover cursor-pointer hover:opacity-90 transition-opacity"
          onClick={() => window.open(url, "_blank")}
        />
      );
    }
    if (content.startsWith("[ویس]:")) {
      const url = content.replace("[ویس]:", "").trim();
      return (
        <div className="flex items-center gap-2 p-2 bg-background/50 rounded-lg">
          <Button
            size="sm"
            variant="ghost"
            className="w-8 h-8 p-0"
            onClick={() => playingAudio === url ? stopAudio() : playAudio(url)}
          >
            {playingAudio === url ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4" />
            )}
          </Button>
          <div className="flex-1 h-1 bg-muted-foreground/20 rounded-full">
            <div className={cn(
              "h-full bg-primary rounded-full transition-all",
              playingAudio === url ? "animate-pulse w-full" : "w-0"
            )} />
          </div>
          <Mic className="w-4 h-4 text-muted-foreground" />
        </div>
      );
    }
    return <p className="text-foreground">{content}</p>;
  };

  if (!user) {
    return <AuthRequired title={t("box_messages_title")} description={t("box_messages_desc")} />;
  }

  return (
    <>
      <Helmet>
        <title>{t("box_messages_title")} | {t("business_dashboard_label")}</title>
      </Helmet>
      <div className="min-h-screen bg-background flex flex-col">
        <DashboardHeader title={t("box_messages_title")} showBack />

        <main className="flex-1 container mx-auto px-4 py-4 flex flex-col max-w-3xl">
          {/* Chat Header */}
          <div className="bg-primary/10 border border-primary/20 rounded-2xl p-4 mb-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center border-2 border-primary">
              <Shield className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">{t("admin_support")}</h2>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-sm text-green-500">{t("online")}</span>
              </div>
            </div>
          </div>

          {/* Messages Container */}
          <div className="flex-1 bg-card/50 border border-border/50 rounded-2xl overflow-hidden flex flex-col min-h-[400px] max-h-[500px]">
            {loading ? (
              <div className="flex-1 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : (
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {/* Welcome message */}
                  <div className="flex justify-end">
                    <div className="max-w-[70%] p-4 rounded-2xl bg-muted/50 border border-muted-foreground/20 rounded-bl-sm">
                      <p className="text-foreground">{t("welcome_message")}</p>
                      <span className="text-xs text-muted-foreground mt-2 block text-left">{t("admin_support")}</span>
                    </div>
                  </div>

                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={cn(
                        "flex",
                        message.sender_id === user?.id ? "justify-start" : "justify-end"
                      )}
                    >
                      <div
                        className={cn(
                          "max-w-[70%] p-4 rounded-2xl",
                          message.sender_id === user?.id
                            ? "bg-primary/20 border border-primary/30 rounded-br-sm"
                            : "bg-muted/50 border border-muted-foreground/20 rounded-bl-sm"
                        )}
                      >
                        {renderMessageContent(message.content)}
                        <span className="text-xs text-muted-foreground mt-2 block text-left">
                          {formatTime(message.created_at)}
                        </span>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>
            )}
          </div>

          {/* Input Area */}
          <div className="bg-card/50 border border-border/50 rounded-2xl p-4 mt-4">
            {isRecording ? (
              <div className="flex items-center gap-4">
                <div className="flex-1 flex items-center gap-3 p-3 bg-destructive/10 rounded-xl border border-destructive/30">
                  <div className="w-3 h-3 rounded-full bg-destructive animate-pulse" />
                  <span className="text-destructive font-medium">{t("recording")}</span>
                  <span className="text-destructive">{formatRecordingTime(recordingTime)}</span>
                </div>
                <Button
                  onClick={stopRecording}
                  className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                >
                  <Square className="w-5 h-5" />
                </Button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  {/* Image Upload Button */}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-primary"
                    disabled={uploading || sending}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Image className="w-5 h-5" />}
                  </Button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                  />

                  {/* Voice Record Button */}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-primary"
                    disabled={uploading || sending}
                    onClick={startRecording}
                  >
                    <Mic className="w-5 h-5" />
                  </Button>

                  {/* Text Input */}
                  <Input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder={t("type_message")}
                    className="flex-1 bg-background/50 border-border/50 focus:border-primary"
                    disabled={sending || uploading}
                    maxLength={VALIDATION_LIMITS.messages.contentMax}
                  />

                  {/* Send Button */}
                  <Button
                    onClick={() => handleSendMessage()}
                    disabled={!newMessage.trim() || sending || uploading}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground px-6"
                  >
                    {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                  </Button>
                </div>
                {/* Character Counter */}
                <span className="text-xs text-muted-foreground text-left">
                  {t("character_limit", { current: newMessage.length, max: VALIDATION_LIMITS.messages.contentMax })}
                </span>
              </div>
            )}
          </div>
        </main>
      </div>
    </>
  );
};

export default BusinessMessagesPage;