import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import OpenAI from "openai"; // optional, only if you want replies

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

const CHAT_NAMES = [
  "Morning Chat ☀️",
  "Quick Thoughts 💭",
  "Brainstorm 🧠",
  "Coffee Talk ☕",
  "Study Session 📚",
  "Night Owl Chat 🌙",
  "Random Ideas ✨",
  "Deep Talk 💬",
  "Focus Mode 🔥",
  "Chill Chat 😌",
];

function getRandomChatName() {
  const name = CHAT_NAMES[Math.floor(Math.random() * CHAT_NAMES.length)];
  const timestamp = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${name} • ${timestamp}`;
}

/* ─────────── CREATE or UPDATE CHAT ─────────── */
export async function POST(req: Request) {
  try {
    const { messages, chatId } = await req.json();
    let chat;

    // 🆕 Create new chat
    if (!chatId) {
      chat = await prisma.chat.create({
        data: {
          title: getRandomChatName(),
          messages: {
            create: messages.map((msg: any) => ({
              role: msg.role,
              content: msg.content,
            })),
          },
        },
      });
    } else {
      // ➕ Append new user message to existing chat
      chat = await prisma.chat.update({
        where: { id: chatId },
        data: {
          messages: {
            create: messages
              .filter((msg: any) => msg.role === "user")
              .map((msg: any) => ({
                role: msg.role,
                content: msg.content,
              })),
          },
        },
      });
    }

    // 🧠 Optional OpenAI reply
    const lastMessage = messages[messages.length - 1];
    let reply = null;

    if (lastMessage?.role === "user") {
      try {
        const completion = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: "You are DailyMate, a friendly helpful assistant.",
            },
            ...messages,
          ],
        });
        reply =
          completion.choices[0].message?.content || "I'm not sure what to say!";
        await prisma.message.create({
          data: { chatId: chat.id, role: "assistant", content: reply },
        });
      } catch (err) {
        console.error("OpenAI error:", err);
      }
    }

    return NextResponse.json({ chatId: chat.id, reply });
  } catch (error) {
    console.error("Error in /api/chat POST:", error);
    return NextResponse.json(
      { error: "Failed to create/update chat" },
      { status: 500 }
    );
  }
}

/* ─────────── GET ALL CHATS ─────────── */
export async function GET() {
  try {
    const chats = await prisma.chat.findMany({
      include: { messages: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(chats);
  } catch (error) {
    console.error("Failed to fetch chats:", error);
    return NextResponse.json(
      { error: "Failed to load chats" },
      { status: 500 }
    );
  }
}

/* ─────────── EDIT CHAT TITLE ─────────── */
export async function PUT(req: Request) {
  try {
    const { chatId, newTitle } = await req.json();
    if (!chatId || !newTitle) {
      return NextResponse.json(
        { error: "Missing parameters" },
        { status: 400 }
      );
    }

    const updatedChat = await prisma.chat.update({
      where: { id: chatId },
      data: { title: newTitle },
    });

    return NextResponse.json(updatedChat);
  } catch (error) {
    console.error("Error updating chat title:", error);
    return NextResponse.json(
      { error: "Failed to update chat" },
      { status: 500 }
    );
  }
}

/* ─────────── DELETE CHAT (and its messages) ─────────── */
export async function DELETE(req: Request) {
  try {
    const { chatId } = await req.json();
    if (!chatId) {
      return NextResponse.json({ error: "Chat ID required" }, { status: 400 });
    }

    // Cascade delete messages first (Prisma doesn’t always cascade automatically)
    await prisma.message.deleteMany({ where: { chatId } });
    await prisma.chat.delete({ where: { id: chatId } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting chat:", error);
    return NextResponse.json(
      { error: "Failed to delete chat" },
      { status: 500 }
    );
  }
}
