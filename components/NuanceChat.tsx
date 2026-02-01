
"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Image as ImageIcon, PenTool, X, MessageCircle, Paperclip, Smile, MoreVertical, UserMinus, User, Star, Search, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useChat } from "@/context/ChatContext";
import { usePathname, useRouter } from "next/navigation";
import { MOCK_USERS } from "@/lib/data";

interface Message {
    id: string;
    sender: "me" | "them";
    text?: string;
    image?: string;
    isSketch?: boolean;
}

const EMOJIS = ["😀", "😂", "😍", "🤔", "😎", "👍", "👎", "🔥", "✨", "🎨", "🎭", "🎼"];

export default function NuanceChat() {
    const pathname = usePathname();
    const { isChatOpen, closeChat, toggleChat, activeUser, openChat } = useChat();
    const router = useRouter();
    const [showMenu, setShowMenu] = useState(false);

    // Menu Handlers
    const handleViewProfile = () => {
        if (!activeUser) return;
        const link = `/profile/${activeUser.id}`;
        router.push(link);
        setShowMenu(false);
    };

    const handleAddCloseFriend = () => {
        alert("เพิ่มเป็นเพื่อนสนิทเรียบร้อยแล้ว!");
        setShowMenu(false);
    };

    const handleUnfriend = () => {
        if (confirm("คุณต้องการเลิกเป็นเพื่อนกับคนนี้ใช่หรือไม่?")) {
            alert("เลิกเป็นเพื่อนเรียบร้อยแล้ว");
            closeChat();
        }
        setShowMenu(false);
    };

    const [messages, setMessages] = useState<Message[]>([
        { id: "1", sender: "them", text: "ฉันชอบภาพร่างลายเส้นที่คุณโพสต์มากเลย" },
        { id: "2", sender: "me", text: "ขอบคุณครับ! มันดูยุ่งเหยิงหน่อยแต่สนุกดี" },
        { id: "3", sender: "them", image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&q=80&auto=format&fit=crop", text: "พื้นผิวดูน่าทึ่งมาก ใช้กระดาษ Cold press หรือเปล่า?" },
    ]);
    const [input, setInput] = useState("");
    const [isQuickDrawOpen, setIsQuickDrawOpen] = useState(false);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);

    // Canvas Refs & Logic
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const isDrawing = useRef(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (isChatOpen) scrollToBottom();
    }, [messages, isChatOpen]);

    // Hide chat widget on dedicated chat pages and public pages (Landing, Login, Onboarding)
    if (pathname?.startsWith("/chat/") || pathname === "/" || pathname === "/login" || pathname === "/onboarding") return null;

    const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        isDrawing.current = true;
        const rect = canvas.getBoundingClientRect();
        ctx.beginPath();
        ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.strokeStyle = "#333";
    };

    const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
        if (!isDrawing.current || !canvasRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const rect = canvas.getBoundingClientRect();
        ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
        ctx.stroke();
    };

    const stopDrawing = () => {
        isDrawing.current = false;
        if (canvasRef.current) {
            const ctx = canvasRef.current.getContext("2d");
            ctx?.closePath();
        }
    };

    const clearCanvas = () => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        if (canvas && ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    };

    const sendSketch = () => {
        if (!canvasRef.current) return;
        const url = canvasRef.current.toDataURL("image/png");
        setMessages([...messages, {
            id: Date.now().toString(),
            sender: "me",
            image: url,
            text: "ส่งภาพวาด 🎨",
            isSketch: true
        }]);
        clearCanvas();
        setIsQuickDrawOpen(false);
    };

    const sendMessage = () => {
        if (!input.trim()) return;
        setMessages([...messages, { id: Date.now().toString(), sender: "me", text: input }]);
        setInput("");
        setShowEmojiPicker(false);
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const url = URL.createObjectURL(file);
            setMessages([...messages, {
                id: Date.now().toString(),
                sender: "me",
                image: url,
                text: `ส่งไฟล์ ${file.type.split('/')[0]}`
            }]);
        }
    };

    const addEmoji = (emoji: string) => {
        setInput(prev => prev + emoji);
    };

    // Derived state for view
    const showInbox = !activeUser;

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-none">
            <AnimatePresence>
                {isChatOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="w-[380px] h-[550px] bg-[#FDFBF7] shadow-2xl rounded-2xl overflow-hidden border border-gray-200 mb-4 pointer-events-auto flex flex-col"
                    >
                        {showInbox ? (
                            // INBOX VIEW
                            <div className="flex flex-col h-full bg-white">
                                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-10">
                                    <h3 className="font-serif font-bold text-xl text-charcoal">ข้อความ</h3>
                                    <button onClick={closeChat} className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100">
                                        <X size={20} />
                                    </button>
                                </div>

                                <div className="p-3">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                        <input
                                            type="text"
                                            placeholder="ค้นหา..."
                                            className="w-full bg-gray-100 pl-9 pr-4 py-2 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-charcoal/20"
                                        />
                                    </div>
                                </div>

                                <div className="flex-1 overflow-y-auto">
                                    {MOCK_USERS.map((user) => (
                                        <div
                                            key={user.id}
                                            onClick={() => openChat(user)}
                                            className="px-4 py-3 hover:bg-gray-50 cursor-pointer flex gap-3 items-center border-b border-gray-50 last:border-0"
                                        >
                                            <div className="relative">
                                                <div className="w-12 h-12 rounded-full overflow-hidden">
                                                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                                                </div>
                                                {user.id === '1' && <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-baseline mb-1">
                                                    <h4 className="font-bold text-charcoal text-sm truncate">{user.name}</h4>
                                                    <span className="text-[10px] text-gray-400">10:30</span>
                                                </div>
                                                <p className="text-xs text-gray-500 truncate">สวัสดีครับ สนใจร่วมงานด้วยครับ</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            // CHAT VIEW
                            <>
                                {/* Header */}
                                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-10 relative">
                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() => openChat(undefined)}
                                            className="p-1 -ml-2 text-gray-400 hover:text-charcoal rounded-full hover:bg-gray-100 transition-colors"
                                        >
                                            <ArrowLeft size={20} />
                                        </button>
                                        <div className="w-10 h-10 rounded-full bg-gray-300 overflow-hidden ring-2 ring-white">
                                            <img src={activeUser.avatar} alt="Avatar" className="w-full h-full object-cover" />
                                        </div>
                                        <div>
                                            <h3 className="font-serif font-bold text-gray-800">{activeUser.name}</h3>
                                            <p className="text-xs text-green-600 flex items-center gap-1">● {activeUser.status || "ออนไลน์"}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <div className="relative">
                                            <button onClick={() => setShowMenu(!showMenu)} className="p-2 text-gray-400 hover:text-charcoal rounded-full hover:bg-gray-100 transition-colors">
                                                <MoreVertical size={20} />
                                            </button>

                                            <AnimatePresence>
                                                {showMenu && (
                                                    <motion.div
                                                        initial={{ opacity: 0, scale: 0.9, y: 10 }}
                                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                                        exit={{ opacity: 0, scale: 0.9, y: 10 }}
                                                        className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-20"
                                                    >
                                                        <button onClick={handleViewProfile} className="w-full px-4 py-3 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700">
                                                            <User size={16} /> ดูโปรไฟล์
                                                        </button>
                                                        <button onClick={handleAddCloseFriend} className="w-full px-4 py-3 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700">
                                                            <Star size={16} /> เพิ่มเพื่อนสนิท
                                                        </button>
                                                        <button onClick={handleUnfriend} className="w-full px-4 py-3 text-left text-sm hover:bg-red-50 flex items-center gap-2 text-red-500">
                                                            <UserMinus size={16} /> เลิกเป็นเพื่อน
                                                        </button>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                        <button onClick={closeChat} className="p-2 text-gray-400 hover:text-gray-600 transition-colors rounded-full hover:bg-gray-100">
                                            <X size={20} />
                                        </button>
                                    </div>
                                </div>

                                {/* Chat Area */}
                                <div
                                    className="flex-1 overflow-y-auto p-4 space-y-4"
                                    style={{
                                        backgroundImage: `url("https://www.transparenttextures.com/patterns/cream-paper.png")`,
                                        backgroundColor: '#FDFBF7'
                                    }}
                                >
                                    {messages.map((msg) => (
                                        <motion.div
                                            key={msg.id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className={`flex ${msg.sender === "me" ? "justify-end" : "justify-start"}`}
                                        >
                                            <div className={`max-w-[85%] rounded-2xl p-3 shadow-sm ${msg.sender === "me"
                                                ? "bg-charcoal text-white rounded-br-none"
                                                : "bg-white text-gray-800 rounded-bl-none border border-gray-100"
                                                }`}>
                                                {msg.image && (
                                                    <img src={msg.image} alt="Shared" className="rounded-lg mb-2 max-h-40 w-full object-cover" />
                                                )}
                                                {msg.text && <p className="text-sm font-sans leading-relaxed">{msg.text}</p>}
                                            </div>
                                        </motion.div>
                                    ))}
                                    <div ref={messagesEndRef} />
                                </div>

                                {/* Quick Draw Area (Overlay) */}
                                <AnimatePresence>
                                    {isQuickDrawOpen && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 260, opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="bg-white border-t border-gray-200 p-2 relative shrink-0 flex flex-col gap-2"
                                        >
                                            <button onClick={() => setIsQuickDrawOpen(false)} className="absolute top-2 right-2 text-gray-400 hover:text-red-500 z-10"><X size={16} /></button>

                                            <div className="flex justify-between items-center px-1">
                                                <span className="text-xs text-gray-500 font-medium">พื้นที่วาดเขียน</span>
                                                <button
                                                    onClick={clearCanvas}
                                                    className="text-xs text-red-500 hover:underline cursor-pointer"
                                                >
                                                    ล้างกระดาน
                                                </button>
                                            </div>

                                            <div className="relative group border border-gray-300 rounded-lg overflow-hidden bg-white shadow-inner cursor-crosshair">
                                                <canvas
                                                    ref={canvasRef}
                                                    width={340}
                                                    height={180}
                                                    onMouseDown={startDrawing}
                                                    onMouseMove={draw}
                                                    onMouseUp={stopDrawing}
                                                    onMouseLeave={stopDrawing}
                                                    className="w-full h-full touch-none bg-[url('https://www.transparenttextures.com/patterns/graphy.png')]"
                                                />
                                            </div>

                                            <button
                                                onClick={sendSketch}
                                                className="w-full bg-charcoal text-white text-xs py-2 rounded-lg hover:bg-black transition-colors flex items-center justify-center gap-2"
                                            >
                                                <Send size={14} /> ส่งภาพวาด
                                            </button>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Emoji Picker */}
                                <AnimatePresence>
                                    {showEmojiPicker && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 10 }}
                                            className="bg-white border-t border-gray-100 p-2 grid grid-cols-6 gap-2 shrink-0"
                                        >
                                            {EMOJIS.map(emoji => (
                                                <button key={emoji} onClick={() => addEmoji(emoji)} className="text-xl hover:bg-gray-100 rounded p-1 transition-colors">
                                                    {emoji}
                                                </button>
                                            ))}
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Input Area */}
                                <div className="p-3 bg-white border-t border-gray-100 flex items-center gap-2 shrink-0">
                                    <button
                                        onClick={() => setIsQuickDrawOpen(!isQuickDrawOpen)}
                                        className={`p-2 rounded-full transition-colors ${isQuickDrawOpen ? 'text-charcoal bg-gray-100' : 'text-gray-400 hover:bg-gray-50'}`}
                                        title="วาดด่วน"
                                    >
                                        <PenTool size={20} />
                                    </button>

                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        className="hidden"
                                        accept="image/*,video/*"
                                        onChange={handleFileUpload}
                                    />
                                    <button
                                        onClick={() => fileInputRef.current?.click()}
                                        className="p-2 text-gray-400 hover:bg-gray-50 rounded-full transition-colors"
                                    >
                                        <ImageIcon size={20} />
                                    </button>

                                    <button
                                        onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                                        className={`p-2 rounded-full transition-colors ${showEmojiPicker ? 'text-yellow-500 bg-yellow-50' : 'text-gray-400 hover:bg-gray-50'}`}
                                    >
                                        <Smile size={20} />
                                    </button>

                                    <div className="flex-1 relative">
                                        <input
                                            type="text"
                                            value={input}
                                            onChange={(e) => setInput(e.target.value)}
                                            placeholder="พิมพ์ข้อความ..."
                                            className="w-full bg-gray-100 px-4 py-2 rounded-full text-sm focus:outline-none focus:ring-1 focus:ring-charcoal/20 transition-all font-sans text-black placeholder-gray-500"
                                            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                                        />
                                    </div>

                                    <button
                                        onClick={sendMessage}
                                        disabled={!input.trim()}
                                        className="p-2 bg-charcoal text-white rounded-full hover:bg-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <Send size={18} />
                                    </button>
                                </div>
                            </>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Launcher Button */}
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                    if (isChatOpen) {
                        closeChat();
                    } else {
                        openChat(undefined); // Open inbox by default
                    }
                }}
                className="w-14 h-14 bg-charcoal text-white rounded-full shadow-xl flex items-center justify-center pointer-events-auto hover:bg-black transition-colors z-50"
            >
                {isChatOpen ? <X size={24} /> : <MessageCircle size={28} />}
            </motion.button>
        </div>
    );
}
