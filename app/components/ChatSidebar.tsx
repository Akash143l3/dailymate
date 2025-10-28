"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Edit2, Check, X } from "lucide-react";

interface ChatSidebarProps {
  selectedChatId?: string;
  onSelect: (id: string) => void;
}

export default function ChatSidebar({
  selectedChatId,
  onSelect,
}: ChatSidebarProps) {
  const [chats, setChats] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");

  useEffect(() => {
    fetchChats();
  }, []);

  const fetchChats = async () => {
    try {
      const res = await fetch("/api/chat");
      if (!res.ok) throw new Error("Failed to fetch chats");
      const data = await res.json();
      setChats(data);
    } catch (err) {
      console.error("Failed to load chats:", err);
    }
  };

  const createNewChat = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [] }),
      });

      const data = await res.json();
      if (data.chatId) {
        await fetchChats();
        onSelect(data.chatId);
      }
    } catch (err) {
      console.error("Failed to create new chat:", err);
    } finally {
      setLoading(false);
    }
  };

  const deleteChat = async (chatId: string) => {
    if (!confirm("Are you sure you want to delete this chat?")) return;
    try {
      await fetch("/api/chat", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId }),
      });
      setChats((prev) => prev.filter((c) => c.id !== chatId));
      if (selectedChatId === chatId) onSelect("");
    } catch (err) {
      console.error("Failed to delete chat:", err);
    }
  };

  const startEditing = (chat: any) => {
    setEditingId(chat.id);
    setEditTitle(chat.title);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditTitle("");
  };

  const saveEdit = async (chatId: string) => {
    if (!editTitle.trim()) return;
    try {
      const res = await fetch("/api/chat", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId, newTitle: editTitle }),
      });
      if (!res.ok) throw new Error("Failed to update chat");
      await fetchChats();
      setEditingId(null);
    } catch (err) {
      console.error("Failed to edit chat:", err);
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const isToday =
      date.getDate() === now.getDate() &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear();

    return isToday
      ? `Today at ${date.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        })}`
      : `${date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        })}, ${date.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        })}`;
  };

  return (
    <div className="w-72 border-r bg-gray-50 dark:bg-gray-900 overflow-y-auto flex flex-col">
      {/* Header */}
      <div className="p-4 border-b flex items-center justify-between">
        <h2 className="text-lg font-semibold">Chats 💬</h2>
      </div>

      {/* New Chat Button */}
      <div className="p-3 border-b flex justify-center">
        <button
          onClick={createNewChat}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition disabled:opacity-50"
        >
          <Plus size={18} />
          {loading ? "Creating..." : "New Chat"}
        </button>
      </div>

      {/* Chat List */}
      {chats.length === 0 ? (
        <p className="p-4 text-gray-500 text-center">No chats yet.</p>
      ) : (
        <ul>
          {chats.map((chat) => (
            <li
              key={chat.id}
              className={`p-3 border-b hover:bg-blue-100 dark:hover:bg-gray-800 transition ${
                selectedChatId === chat.id ? "bg-blue-50 dark:bg-gray-800" : ""
              }`}
            >
              {editingId === chat.id ? (
                <div className="flex items-center gap-2">
                  <input
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="flex-1 p-1 border rounded text-sm dark:bg-gray-800 dark:text-gray-100"
                    autoFocus
                  />
                  <button
                    onClick={() => saveEdit(chat.id)}
                    className="text-green-600 hover:text-green-800"
                  >
                    <Check size={16} />
                  </button>
                  <button
                    onClick={cancelEditing}
                    className="text-red-600 hover:text-red-800"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => onSelect(chat.id)}
                  className="flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="flex flex-col">
                    <span className="font-medium text-gray-900 dark:text-gray-100 truncate">
                      {chat.title}
                    </span>
                    <span className="text-xs text-gray-500 mt-1">
                      {formatTime(chat.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        startEditing(chat);
                      }}
                      className="text-blue-500 hover:text-blue-700"
                      title="Edit"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteChat(chat.id);
                      }}
                      className="text-red-500 hover:text-red-700"
                      title="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
