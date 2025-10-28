"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

export default function NewChatButton({
  onNewChat,
}: {
  onNewChat: (chatId: string) => void;
}) {
  const [loading, setLoading] = useState(false);

  const handleNewChat = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: "Hey DailyMate!" }],
          newChat: true,
        }),
      });

      const data = await res.json();
      if (data.chatId) {
        onNewChat(data.chatId); // tell parent the new chat ID
      }
    } catch (err) {
      console.error("Failed to create chat:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleNewChat}
      disabled={loading}
      className="flex items-center justify-center gap-2 bg-linear-to-r from-blue-600 to-indigo-600 text-white px-5 py-2 rounded-xl shadow-md hover:from-blue-700 hover:to-indigo-700 transition-all active:scale-95 disabled:opacity-70"
    >
      <Plus size={18} />
      {loading ? "Creating..." : "New Chat"}
    </button>
  );
}
