"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Send, MoreVertical } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { getMessages, sendMessage } from "@/lib/api";
import { Avatar } from "@/components/ui/Avatar";
import { formatRelativeTime, cn } from "@/lib/utils";
import type { Message } from "@/types";

export function ChatScreen() {
  const { chatMatchId, matches, currentUser, setCurrentView } = useAppStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const match = matches.find((m) => m.id === chatMatchId);
  const partner = match?.matched_user;

  useEffect(() => {
    if (!chatMatchId) return;
    loadMessages();
  }, [chatMatchId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function loadMessages() {
    if (!chatMatchId) return;
    setIsLoading(true);
    try {
      const data = await getMessages(chatMatchId);
      setMessages(data);
    } catch {
      // Mock messages for dev
      setMessages([
        {
          id: "m1",
          match_id: chatMatchId!,
          sender_id: partner?.id ?? "other",
          content: "Hey! 👋 Nice to match with you!",
          created_at: new Date(Date.now() - 3600000).toISOString(),
          is_read: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSend() {
    if (!input.trim() || !chatMatchId || isSending) return;
    const content = input.trim();
    setInput("");
    setIsSending(true);

    // Optimistic update
    const optimistic: Message = {
      id: `temp-${Date.now()}`,
      match_id: chatMatchId,
      sender_id: currentUser?.id ?? "me",
      content,
      created_at: new Date().toISOString(),
      is_read: false,
    };
    setMessages((prev) => [...prev, optimistic]);

    try {
      const sent = await sendMessage(chatMatchId, content);
      setMessages((prev) =>
        prev.map((m) => (m.id === optimistic.id ? sent : m))
      );
    } catch {
      // Keep optimistic message in dev
    } finally {
      setIsSending(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  if (!partner) {
    return (
      <div className="flex flex-col h-full items-center justify-center bg-[#0f0f0f]">
        <p className="text-white/40">Conversation not found</p>
        <button
          onClick={() => setCurrentView("matches")}
          className="text-[#ff3b5c] text-sm mt-2"
        >
          Go back
        </button>
      </div>
    );
  }

  const myId = currentUser?.id ?? "me";

  return (
    <div className="flex flex-col h-full bg-[#0f0f0f]">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-white/5 bg-[#0f0f0f]">
        <button
          onClick={() => setCurrentView("matches")}
          className="w-9 h-9 rounded-full bg-white/8 flex items-center justify-center active:scale-95 transition-transform"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>

        <button
          onClick={() => {}}
          className="flex items-center gap-3 flex-1"
        >
          <Avatar
            userId={partner.id}
            name={partner.first_name}
            photoUrl={partner.photos?.[0]}
            size="sm"
            showOnline
            verified={partner.is_verified}
          />
          <div>
            <p className="text-white font-semibold text-sm">{partner.first_name}</p>
            <p className="text-green-400 text-xs">Online</p>
          </div>
        </button>

        <button className="w-9 h-9 rounded-full bg-white/8 flex items-center justify-center">
          <MoreVertical className="w-5 h-5 text-white/60" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto scroll-area px-4 py-4 flex flex-col gap-2">
        {isLoading ? (
          <div className="flex flex-col gap-3">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className={cn(
                  "flex",
                  i % 2 === 0 ? "justify-start" : "justify-end"
                )}
              >
                <div
                  className={cn(
                    "h-10 rounded-2xl shimmer",
                    i % 2 === 0 ? "w-48" : "w-36"
                  )}
                />
              </div>
            ))}
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {messages.map((msg, i) => {
              const isMe = msg.sender_id === myId;
              const showAvatar =
                !isMe &&
                (i === 0 || messages[i - 1].sender_id !== msg.sender_id);

              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.2 }}
                  className={cn(
                    "flex items-end gap-2",
                    isMe ? "justify-end" : "justify-start"
                  )}
                >
                  {!isMe && (
                    <div className="w-7 flex-shrink-0">
                      {showAvatar && (
                        <Avatar
                          userId={partner.id}
                          name={partner.first_name}
                          photoUrl={partner.photos?.[0]}
                          size="xs"
                        />
                      )}
                    </div>
                  )}
                  <div
                    className={cn(
                      "max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed",
                      isMe
                        ? "bg-gradient-to-br from-[#ff3b5c] to-[#ff6b35] text-white rounded-br-sm"
                        : "bg-white/8 text-white rounded-bl-sm"
                    )}
                  >
                    <p>{msg.content}</p>
                    <p
                      className={cn(
                        "text-[10px] mt-1",
                        isMe ? "text-white/60 text-right" : "text-white/30"
                      )}
                    >
                      {formatRelativeTime(msg.created_at)}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 pb-24 pt-3 border-t border-white/5">
        <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-4 py-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Message ${partner.first_name}...`}
            className="flex-1 bg-transparent text-white placeholder-white/30 text-sm focus:outline-none py-1"
          />
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleSend}
            disabled={!input.trim() || isSending}
            className={cn(
              "w-9 h-9 rounded-xl flex items-center justify-center transition-all",
              input.trim()
                ? "bg-gradient-to-br from-[#ff3b5c] to-[#ff6b35] text-white"
                : "bg-white/5 text-white/20"
            )}
          >
            <Send className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}
