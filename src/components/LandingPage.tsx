import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import React, { useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  MessageSquare,
  Users,
} from "lucide-react";

const images = [
  {
    src: "https://images.pexels.com/photos/8386440/pexels-photo-8386440.jpeg?auto=compress&cs=tinysrgb&w=800",
    alt: "AI Assistant",
    title: "智能对话助手",
    description: "24/7 专业AI助手为您服务",
  },
  {
    src: "https://images.pexels.com/photos/590022/pexels-photo-590022.jpeg?auto=compress&cs=tinysrgb&w=800",
    alt: "Data Analysis",
    title: "数据分析专家",
    description: "深度分析，智能洞察",
  },
  {
    src: "https://images.pexels.com/photos/3861969/pexels-photo-3861969.jpeg?auto=compress&cs=tinysrgb&w=800",
    alt: "Creative AI",
    title: "创意内容生成",
    description: "激发灵感，创造无限可能",
  },
];

export function LandingPage() {
  const [currentIndex, setCurrentIndex] = useState(1);
  const navigate = useNavigate();
  const { user } = useAuth();

  const nextImage = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleImageClick = (index: number) => {
    if (index === currentIndex) {
      if (user) {
        navigate("/chat");
      } else {
        navigate("/login");
      }
    } else {
      setCurrentIndex(index);
    }
  };

  const getImagePosition = (index: number) => {
    const diff = (index - currentIndex + images.length) % images.length;
    if (diff === 0) return "center";
    if (diff === 1 || diff === -2) return "right";
    return "left";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-100 via-teal-50 to-blue-100">
      <main className="grid grid-rows-[1fr_4fr_auto] min-h-screen">
        {/* Header */}
        <header className="flex justify-center items-center py-8 px-4">
          <motion.h1
            className="text-4xl md:text-6xl font-bold text-center"
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="bg-gradient-to-r from-teal-600 via-white to-pink-500 bg-clip-text text-transparent bg-[length:200%_auto] animate-[gradient-move_3s_linear_infinite]">
              —————欢迎使用 <strong>KATA</strong> —— AI智能体————
            </span>
          </motion.h1>
        </header>

        {/* Carousel Section */}
        <article className="flex justify-center items-center w-full px-4">
          <div className="flex items-center justify-center w-full max-w-6xl h-full">
            <motion.button
              onClick={prevImage}
              className="carousel-btn"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <ChevronLeft size={32} />
            </motion.button>

            <div className="relative flex-1 h-96 mx-8">
              <AnimatePresence>
                {images.map((image, index) => {
                  const position = getImagePosition(index);
                  const isCenter = position === "center";

                  return (
                    <motion.div
                      key={index}
                      className={`absolute inset-0 flex justify-center items-center ${
                        isCenter ? "cursor-pointer" : "cursor-default"
                      }`}
                      initial={{ opacity: 0 }}
                      animate={{
                        opacity: position === "center" ? 1 : 0.6,
                        scale: position === "center" ? 1 : 0.8,
                        x:
                          position === "left"
                            ? "-60%"
                            : position === "right"
                            ? "60%"
                            : "0%",
                        zIndex: position === "center" ? 10 : 5,
                      }}
                      whileHover={
                        isCenter
                          ? {
                              scale: 1.05,
                              boxShadow: "0 20px 40px rgba(0,0,0,0.2)",
                            }
                          : {}
                      }
                      transition={{ duration: 0.5, ease: "easeOut" }}
                      onClick={() => handleImageClick(index)}
                    >
                      <div className="relative">
                        <img
                          src={image.src}
                          alt={image.alt}
                          className="w-80 h-96 object-cover rounded-2xl border-4 border-white/50 shadow-lg"
                        />
                        {isCenter && (
                          <motion.div
                            className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent rounded-2xl flex flex-col justify-end p-6"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 }}
                          >
                            <h3 className="text-white text-xl font-bold mb-2">
                              {image.title}
                            </h3>
                            <p className="text-white/90 text-sm">
                              {image.description}
                            </p>
                          </motion.div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            <motion.button
              onClick={nextImage}
              className="carousel-btn"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <ChevronRight size={32} />
            </motion.button>
          </div>
        </article>

        {/* Features Section */}
        <section className="py-12 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid md:grid-cols-3 gap-8">
              <motion.div
                className="feature-card"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                <div className="feature-icon">
                  <Sparkles size={32} />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  智能对话
                </h3>
                <p className="text-gray-600">
                  先进的AI技术，理解用户需求，提供个性化服务
                </p>
              </motion.div>

              <motion.div
                className="feature-card"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <div className="feature-icon">
                  <MessageSquare size={32} />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  多场景应用
                </h3>
                <p className="text-gray-600">
                  学习咨询、生活助手、工作协作，满足各种需求
                </p>
              </motion.div>

              <motion.div
                className="feature-card"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                <div className="feature-icon">
                  <Users size={32} />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  用户体验
                </h3>
                <p className="text-gray-600">
                  简洁界面，流畅交互，让AI助手真正融入日常
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <aside className="py-6 px-4 text-right text-sm text-gray-600 bg-gradient-to-r from-cyan-100/50 via-teal-50/50 to-blue-100/50">
          <div className="max-w-6xl mx-auto">
            <span>版本 1.0.3</span> | <span>备案号：京ICP备12345678号</span> |
            <span>© 2025 KATA. All rights reserved.</span> |
            <a href="#" className="hover:text-teal-600 transition-colors">
              隐私政策
            </a>{" "}
            |
            <a href="#" className="hover:text-teal-600 transition-colors">
              服务条款
            </a>
          </div>
        </aside>
      </main>

      <style>{`
    @keyframes gradient-move {
      0% { background-position: 0% center; }
      100% { background-position: 200% center; }
    }

  .carousel-btn {
    @apply bg-teal-100/80 hover:bg-teal-200/80 border border-teal-200 
           rounded-full p-4 text-teal-700 transition-all duration-300
           backdrop-blur-sm shadow-lg hover:shadow-xl;
  }

  .feature-card {
    @apply bg-white/70 backdrop-blur-sm rounded-2xl p-6 text-center
           shadow-lg hover:shadow-xl transition-all duration-300
           border border-white/50 hover:bg-white/80;
  }

  .feature-icon {
    @apply w-16 h-16 bg-gradient-to-br from-teal-500 to-cyan-600
           rounded-full flex items-center justify-center mx-auto mb-4
           text-white shadow-lg;
  }
`}</style>
    </div>
  );
}