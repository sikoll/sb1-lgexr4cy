import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Plus,
  Menu,
  User,
  Settings,
  LogOut,
  MessageSquare,
  Trash2,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { format } from "date-fns";
import { difyService } from "../services/difyService";

interface Message {
  id: string;
  content: string;
  role: "user" | "assistant";
  created_at: string;
}

interface Conversation {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<string | null>(
    null
  );
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  // 获取用户对话
  useEffect(() => {
    if (user) fetchConversations();
  }, [user]);

  // 滚动到最新消息
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 获取当前用户的对话列表
  const fetchConversations = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("conversations")
        .select("*")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false });

      if (error) throw error;

      setConversations(data || []);

      if (data && data.length > 0 && !currentConversation) {
        setCurrentConversation(data[0].id);
        fetchMessages(data[0].id);
      }
    } catch (error) {
      console.error("Error fetching conversations:", error);
    }
  };

  // 获取消息
  const fetchMessages = async (conversationId: string) => {
    try {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });

      if (error) throw error;

      setMessages(data || []);
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  // 新建对话
  const createNewConversation = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("conversations")
        .insert([
          {
            user_id: user.id,
            title: `新对话 ${conversations.length + 1}`,
          },
        ])
        .select()
        .single<Conversation>();

      if (error) throw error;

      setConversations((prev) => [data, ...prev]);
      setCurrentConversation(data.id);
      setMessages([]);
    } catch (error) {
      console.error("Error creating conversation:", error);
    }
  };

  // 选择对话
  const selectConversation = (conversationId: string) => {
    setCurrentConversation(conversationId);
    fetchMessages(conversationId);
  };

  // 删除对话
  const deleteConversation = async (
    conversationId: string,
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    try {
      const { error } = await supabase
        .from("conversations")
        .delete()
        .eq("id", conversationId)
        .eq("user_id", user?.id); // RLS 友好

      if (error) throw error;

      setConversations((prev) => prev.filter((c) => c.id !== conversationId));

      if (currentConversation === conversationId) {
        const remaining = conversations.filter((c) => c.id !== conversationId);
        if (remaining.length > 0) selectConversation(remaining[0].id);
        else {
          setCurrentConversation(null);
          setMessages([]);
        }
      }
    } catch (error) {
      console.error("Error deleting conversation:", error);
    }
  };

  // 模拟 AI 响应
  const simulateAIResponse = async (userMessage: string): Promise<string> => {
    try {
      const response = await difyService.sendMessage(
        userMessage,
        currentConversation || undefined,
        user?.id
      );
      return response.answer;
    } catch (error) {
      console.error("AI响应失败:", error);
      return `我理解您的问题："${userMessage}"。作为KATA智能助手，我很乐意为您提供帮助。（注意：请检查Dify API配置）`;
    }
  };

  // 发送消息
  const sendMessage = async () => {
    if (!input.trim() || !currentConversation || loading || !user) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: input.trim(),
      role: "user",
      created_at: new Date().toISOString(),
    };

    setInput("");
    setLoading(true);

    try {
      // 插入用户消息
      const { error: userError } = await supabase
        .from("messages")
        .insert([
          {
            conversation_id: currentConversation,
            content: userMessage.content,
            role: "user",
          },
        ])
        .select()
        .single<Message>();

      if (userError) throw userError;

      setMessages((prev) => [...prev, userMessage]);

      // AI 响应
      const aiResponse = await simulateAIResponse(userMessage.content);

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: aiResponse,
        role: "assistant",
        created_at: new Date().toISOString(),
      };

      const { error: aiError } = await supabase
        .from("messages")
        .insert([
          {
            conversation_id: currentConversation,
            content: aiMessage.content,
            role: "assistant",
          },
        ])
        .select()
        .single<Message>();

      if (aiError) throw aiError;

      setMessages((prev) => [...prev, aiMessage]);

      // 更新对话时间
      await supabase
        .from("conversations")
        .update({ updated_at: new Date().toISOString() })
        .eq("id", currentConversation)
        .eq("user_id", user.id);

      fetchConversations();
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  if (!user) {
    navigate("/login");
    return null;
  }

  return (
    <div className="h-screen bg-gradient-to-br from-cyan-50 via-teal-25 to-blue-50 flex">
      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            className="w-80 bg-white/80 backdrop-blur-lg border-r border-white/50 flex flex-col"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 320, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Header */}
            <div className="p-6 border-b border-white/50">
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
                  KATA
                </h1>
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="p-2 rounded-full bg-gradient-to-r from-teal-500 to-cyan-500 text-white"
                  >
                    <User size={20} />
                  </button>
                  <AnimatePresence>
                    {showUserMenu && (
                      <motion.div
                        className="absolute right-0 top-12 bg-white rounded-lg shadow-lg border border-gray-200 min-w-48 z-50"
                        initial={{ opacity: 0, scale: 0.95, y: -10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -10 }}
                      >
                        <div className="p-3 border-b border-gray-100">
                          <p className="font-medium text-gray-800">
                            {profile?.full_name || "用户"}
                          </p>
                          <p className="text-sm text-gray-600">{user.email}</p>
                        </div>
                        <div className="py-1">
                          <button
                            onClick={() => navigate("/profile")}
                            className="flex items-center gap-2 w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50"
                          >
                            <Settings size={16} />
                            个人设置
                          </button>
                          <button
                            onClick={handleSignOut}
                            className="flex items-center gap-2 w-full px-4 py-2 text-left text-red-600 hover:bg-red-50"
                          >
                            <LogOut size={16} />
                            退出登录
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
              <motion.button
                onClick={createNewConversation}
                className="w-full flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-teal-600 to-cyan-600 text-white rounded-xl hover:from-teal-700 hover:to-cyan-700 transition-all duration-200"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Plus size={20} />
                新建对话
              </motion.button>
            </div>

            {/* Conversations List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {conversations.map((conversation) => (
                <motion.div
                  key={conversation.id}
                  className={`group flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all duration-200 ${
                    currentConversation === conversation.id
                      ? "bg-gradient-to-r from-teal-500/20 to-cyan-500/20 border border-teal-200"
                      : "hover:bg-white/50"
                  }`}
                  onClick={() => selectConversation(conversation.id)}
                  whileHover={{ x: 4 }}
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <MessageSquare
                      size={16}
                      className="text-teal-600 flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {conversation.title}
                      </p>
                      <p className="text-xs text-gray-500">
                        {format(
                          new Date(conversation.updated_at),
                          "MM/dd HH:mm"
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => deleteConversation(conversation.id, e)}
                      className="p-1 hover:bg-red-100 rounded text-red-500 hover:text-red-700"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="p-4 bg-white/80 backdrop-blur-lg border-b border-white/50 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-white/50 rounded-lg transition-colors"
            >
              <Menu size={20} />
            </button>
            <h2 className="font-semibold text-gray-800">
              {conversations.find((c) => c.id === currentConversation)?.title ||
                "KATA AI 助手"}
            </h2>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <AnimatePresence>
            {messages.map((message, index) => (
              <motion.div
                key={message.id || index}
                className={`flex ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div
                  className={`max-w-2xl px-6 py-4 rounded-2xl ${
                    message.role === "user"
                      ? "bg-gradient-to-r from-teal-600 to-cyan-600 text-white"
                      : "bg-white/80 backdrop-blur-lg border border-white/50 text-gray-800"
                  }`}
                >
                  <p className="leading-relaxed">{message.content}</p>
                  <p
                    className={`text-xs mt-2 ${
                      message.role === "user"
                        ? "text-white/70"
                        : "text-gray-500"
                    }`}
                  >
                    {format(new Date(message.created_at), "HH:mm")}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {loading && (
            <motion.div
              className="flex justify-start"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="bg-white/80 backdrop-blur-lg border border-white/50 px-6 py-4 rounded-2xl">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-teal-500 rounded-full animate-bounce"></div>
                    <div
                      className="w-2 h-2 bg-teal-500 rounded-full animate-bounce"
                      style={{ animationDelay: "0.1s" }}
                    ></div>
                    <div
                      className="w-2 h-2 bg-teal-500 rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600 ml-2">
                    KATA正在思考...
                  </span>
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 bg-white/80 backdrop-blur-lg border-t border-white/50">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-end gap-4">
              <div className="flex-1 relative">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="输入您的问题..."
                  className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200 max-h-32"
                  rows={1}
                  disabled={loading || !currentConversation}
                />
              </div>
              <motion.button
                onClick={sendMessage}
                disabled={!input.trim() || loading || !currentConversation}
                className="p-3 bg-gradient-to-r from-teal-600 to-cyan-600 text-white rounded-xl hover:from-teal-700 hover:to-cyan-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Send size={20} />
              </motion.button>
            </div>
            <p className="text-xs text-gray-500 mt-2 text-center">
              按 Enter 发送消息，Shift + Enter 换行
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
