"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "../components/DashboardLayout";
import ChatSidebar from "../components/ChatSidebar";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [chatId, setChatId] = useState<string | null>(null);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = { role: "user", content: input };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updatedMessages, chatId }),
      });

      const data = await res.json();

      if (data.reply) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.reply },
        ]);
        setChatId(data.chatId);
      }
    } catch (err) {
      console.error("Error sending message:", err);
    } finally {
      setLoading(false);
    }
  };

  // Load existing chat when selected
  const handleSelectChat = async (id: string) => {
    setChatId(id);
    setLoading(true);

    try {
      const res = await fetch(`/api/chat`);
      const allChats = await res.json();
      const selected = allChats.find((c: any) => c.id === id);

      if (selected) {
        setMessages(selected.messages);
      }
    } catch (err) {
      console.error("Failed to load chat:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex h-[calc(100vh-4rem)] border rounded-xl overflow-hidden">
        {/* Sidebar */}
        <ChatSidebar
          selectedChatId={chatId ?? undefined}
          onSelect={handleSelectChat}
        />

        {/* Chat Area */}
        <div className="flex-1 flex flex-col p-6 bg-white dark:bg-gray-900">
          <h1 className="text-2xl font-semibold mb-4">
            Chat with DailyMate 🤖
          </h1>

          <div className="flex-1 overflow-y-auto border rounded-xl p-4 mb-4 bg-gray-50 dark:bg-gray-800">
            {messages.length === 0 ? (
              <p className="text-gray-500 text-center">
                Start chatting with your AI companion!
              </p>
            ) : (
              messages.map((msg, index) => (
                <div
                  key={index}
                  className={`mb-3 flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`px-4 py-2 rounded-xl max-w-[80%] ${
                      msg.role === "user"
                        ? "bg-blue-600 text-white"
                        : "bg-gray-200 dark:bg-gray-700"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Type your message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              className="flex-1 p-3 border rounded-xl bg-white dark:bg-gray-900 focus:outline-none"
            />
            <button
              onClick={handleSend}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition"
            >
              {loading ? "..." : "Send"}
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
