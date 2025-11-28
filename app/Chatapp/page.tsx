"use client";
import React, { useEffect, useState } from "react";
import {
  Send,
  Search,
  MoreVertical,
  Phone,
  Video,
  Paperclip,
  Smile,
  Menu,
  X,
} from "lucide-react";
import { io, Socket } from "socket.io-client";

interface Message {
  id: number;
  text: string;
  sender: "me" | "other";
  time: string;
}

interface Contact {
  id: number;
  name: string;
  avatar: string;
  lastMessage: string;
  time: string;
  unread: number;
  online: boolean;
}

type MessagesState = Record<number, Message[]>;

export default function ChatApp() {
  const socketRef = React.useRef<Socket | null>(null);
  const mySocketIdRef = React.useRef<string | null>(null);

  const [selectedChat, setSelectedChat] = useState<number>(0);
  const [message, setMessage] = useState<string>("");
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [showAttachMenu, setShowAttachMenu] = useState(false);

  const [messages, setMessages] = useState<MessagesState>({
    0: [],
    1: [],
    2: [],
  });

  const contacts: Contact[] = [
    {
      id: 0,
      name: "Sarah Chen",
      avatar: "👩‍💼",
      lastMessage: "Pretty good! Working on...",
      time: "10:33 AM",
      unread: 2,
      online: true,
    },
    {
      id: 1,
      name: "Mike Johnson",
      avatar: "👨‍💻",
      lastMessage: "Yes! They look amazing.",
      time: "9:20 AM",
      unread: 0,
      online: true,
    },
    {
      id: 2,
      name: "Team Alpha",
      avatar: "👥",
      lastMessage: "Meeting at 3 PM today",
      time: "Yesterday",
      unread: 0,
      online: false,
    },
    {
      id: 3,
      name: "Emma Wilson",
      avatar: "👩‍🎨",
      lastMessage: "Thanks for your help!",
      time: "2 days ago",
      unread: 0,
      online: false,
    },
  ];

  useEffect(() => {
    if (!socketRef.current) {
      socketRef.current = io("http://localhost:3000", {
        transports: ["websocket", "polling"],
      });
    }
    const socket = socketRef.current;

    socket.on("connect", () => {
      console.log("✅ Socket connected! ID:", socket.id);
      mySocketIdRef.current = socket.id || null;
    });

    const handleIncoming = (msg: Message & { chatId: number; socketId?: string }) => {
      console.log("📨 Received:", msg);
      console.log("🆔 My ID:", mySocketIdRef.current, "| Msg ID:", msg.socketId);
      
      
      if (msg.socketId && msg.socketId === mySocketIdRef.current) {
        console.log("⚠️ Ignoring my own message");
        return;
      }
      
      setMessages((prev) => ({
        ...prev,
        [msg.chatId]: [...(prev[msg.chatId] || []), { ...msg, sender: "other" }],
      }));
    };

    socket.on("chatmessage", handleIncoming);

    return () => {
      socket.off("chatmessage", handleIncoming);
      socket.off("connect");
    };
  }, []);

  const handleSendMessage = () => {
    if (!message.trim() || !socketRef.current) return;

    const newMessage: Message = {
      id: Date.now() + Math.random(),
      text: message,
      sender: "me",
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

   
    setMessages((prev) => ({
      ...prev,
      [selectedChat]: [...(prev[selectedChat] || []), newMessage],
    }));

    const socketId = socketRef.current.id || mySocketIdRef.current;
    console.log("📤 Sending with socketId:", socketId);
    
    socketRef.current.emit("chatmessage", {
      id: newMessage.id,
      text: newMessage.text,
      time: newMessage.time,
      chatId: selectedChat,
      socketId: socketId,
    });

    setMessage("");
  };

  const currentContact = contacts[selectedChat];
  const currentMessages = messages[selectedChat] || [];

  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      {/* Sidebar */}
      <div
        className={`${
          isSidebarOpen ? "w-80" : "w-0"
        } transition-all duration-300 bg-white border-r border-gray-200 flex flex-col overflow-hidden`}
      >
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-800">Messages</h1>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <MoreVertical className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search messages..."
              className="w-full pl-10 pr-4 py-2 bg-gray-100 border-none rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {contacts.map((contact) => (
            <div
              key={contact.id}
              onClick={() => setSelectedChat(contact.id)}
              className={`p-4 flex items-center gap-3 cursor-pointer hover:bg-gray-50 transition-colors ${
                selectedChat === contact.id
                  ? "bg-blue-50 border-l-4 border-blue-500"
                  : ""
              }`}
            >
              <div className="relative">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-2xl">
                  {contact.avatar}
                </div>
                {contact.online && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-semibold text-gray-800 truncate">
                    {contact.name}
                  </h3>
                  <span className="text-xs text-gray-500">{contact.time}</span>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-600 truncate">
                    {contact.lastMessage}
                  </p>
                  {contact.unread > 0 && (
                    <span className="ml-2 px-2 py-0.5 bg-blue-500 text-white text-xs rounded-full">
                      {contact.unread}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors lg:hidden"
            >
              {isSidebarOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>

            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-xl">
                {currentContact.avatar}
              </div>
              {currentContact.online && (
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
              )}
            </div>

            <div>
              <h2 className="font-semibold text-gray-800">
                {currentContact.name}
              </h2>
              <p className="text-xs text-gray-500">
                {currentContact.online ? "Online" : "Offline"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Phone className="w-5 h-5 text-gray-600" />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Video className="w-5 h-5 text-gray-600" />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <MoreVertical className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-gray-50 to-gray-100">
          {currentMessages.map((msg: Message) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.sender === "me" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                  msg.sender === "me"
                    ? "bg-blue-500 text-white rounded-br-none"
                    : "bg-white text-gray-800 rounded-bl-none shadow-sm"
                }`}
              >
                <p className="text-sm">{msg.text}</p>
                <p
                  className={`text-xs mt-1 ${
                    msg.sender === "me" ? "text-blue-100" : "text-gray-500"
                  }`}
                >
                  {msg.time}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white border-t border-gray-200 p-4">
          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => setShowAttachMenu(!showAttachMenu)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Paperclip className="w-5 h-5 text-gray-600" />
              </button>

              {showAttachMenu && (
                <div className="absolute bottom-12 left-0 w-50 bg-white rounded-lg shadow-lg border border-gray-200 p-2 z-50">
                  <button className="w-full px-3 py-2 text-left text-black hover:bg-gray-100 rounded">
                    📎 Attach File
                  </button>
                  <button className="w-full px-3 py-2 text-left text-black hover:bg-gray-100 rounded">
                    🖼️ Attach Photo
                  </button>
                </div>
              )}
            </div>

            <div className="flex-1 relative">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                placeholder="Type a message..."
                className="w-full px-4 py-3 bg-gray-100 rounded-full text-sm text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button className="p-2 hover:bg-gray-100 rounded-lg">
              <Smile className="w-5 h-5 text-gray-600" />
            </button>

            <button
              onClick={handleSendMessage}
              className="p-3 bg-blue-500 hover:bg-blue-600 rounded-full text-white"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}