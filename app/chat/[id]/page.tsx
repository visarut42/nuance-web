"use client";

import { useState, useRef, useEffect, use } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Image as ImageIcon, PenTool, X, ArrowLeft, MoreVertical, Phone, Video, Maximize2, Minimize2, Eraser, Pencil, Brush, UserMinus, User as UserIcon, Star, Mic, MicOff, VideoOff, PhoneOff } from "lucide-react";
import Link from "next/link";
import { MOCK_USERS, User } from "@/lib/data";
import { useRouter } from "next/navigation";

interface Message {
    id: string;
    sender: "me" | "them";
    text?: string;
    image?: string;
    isSketch?: boolean;
    timestamp: string;
}

export default function ChatPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params);
    const router = useRouter();
    const [activeUser, setActiveUser] = useState<User | null>(null);
    const [showMenu, setShowMenu] = useState(false);
    const [isCalling, setIsCalling] = useState(false);
    const [callType, setCallType] = useState<"voice" | "video">("voice");
    const [isMuted, setIsMuted] = useState(false);
    const [isVideoOff, setIsVideoOff] = useState(false);

    // Menu Handlers
    const handleViewProfile = () => {
        if (!activeUser) return;
        router.push(`/profile/${activeUser.id}`);
        setShowMenu(false);
    };

    const handleAddCloseFriend = () => {
        alert("เพิ่มเป็นเพื่อนสนิทเรียบร้อยแล้ว!");
        setShowMenu(false);
    };

    const handleUnfriend = () => {
        if (confirm("คุณต้องการเลิกเป็นเพื่อนกับคนนี้ใช่หรือไม่?")) {
            alert("เลิกเป็นเพื่อนเรียบร้อยแล้ว");
            router.push("/profile/me"); // Redirect after unfriend
        }
        setShowMenu(false);
    };

    const handleVoiceCall = () => {
        setCallType("voice");
        setIsCalling(true);
        setIsMuted(false);
        setIsVideoOff(true); // Voice call implies no video initially
    };

    const handleVideoCall = () => {
        setCallType("video");
        setIsCalling(true);
        setIsMuted(false);
        setIsVideoOff(false);
    };

    const endCall = () => {
        setIsCalling(false);
    };

    const [messages, setMessages] = useState<Message[]>([
        { id: "1", sender: "them", text: "สวัสดีครับ! ผมชอบงาน 'Reflection' ของคุณมากเลย", timestamp: "10:30" },
        { id: "2", sender: "me", text: "ขอบคุณมากครับ! ตอนนั้นผมพยายามสื่อสารถึงความเงียบในใจ", timestamp: "10:32" },
        { id: "3", sender: "them", text: "น่าสนใจมาก ผมกำลังหามือกลองสำหรับโปรเจกต์ Performance Art พอดี สนใจคุยรายละเอียดไหมครับ?", timestamp: "10:33" },
    ]);
    const [input, setInput] = useState("");
    const [isQuickDrawOpen, setIsQuickDrawOpen] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [selectedColor, setSelectedColor] = useState("#333333");
    const [tool, setTool] = useState<"pen" | "pencil" | "brush" | "eraser">("pen");
    const [brushSize, setBrushSize] = useState(3);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Canvas logic from reused component
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const isDrawing = useRef(false);

    useEffect(() => {
        if (resolvedParams.id) {
            const found = MOCK_USERS.find(u => u.id === resolvedParams.id);
            setActiveUser(found || MOCK_USERS[1]);
        }
    }, [resolvedParams.id]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const sendMessage = () => {
        if (!input.trim()) return;
        const now = new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
        setMessages([...messages, { id: Date.now().toString(), sender: "me", text: input, timestamp: now }]);
        setInput("");
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const url = URL.createObjectURL(file);
            const now = new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
            setMessages([...messages, {
                id: Date.now().toString(),
                sender: "me",
                image: url,
                text: `ส่งไฟล์รูปภาพ`,
                timestamp: now
            }]);
        }
    };

    // Drawing Logic
    const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        isDrawing.current = true;
        const rect = canvas.getBoundingClientRect();

        // Calculate scale to fix offset issues
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        ctx.beginPath();
        ctx.moveTo((e.clientX - rect.left) * scaleX, (e.clientY - rect.top) * scaleY);

        ctx.lineWidth = brushSize;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        if (tool === "eraser") {
            ctx.globalCompositeOperation = "destination-out";
            ctx.globalAlpha = 1;
        } else {
            ctx.globalCompositeOperation = "source-over";
            ctx.strokeStyle = selectedColor;

            if (tool === "pencil") {
                ctx.globalAlpha = 0.6; // Like a pencil
            } else if (tool === "brush") {
                ctx.globalAlpha = 0.4; // Like a watercolor brush
                ctx.lineWidth = brushSize * 2; // Brushes are usually thicker
            } else {
                ctx.globalAlpha = 1; // Pen is solid
            }
        }
    };

    const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
        if (!isDrawing.current || !canvasRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;

        ctx.lineTo(x, y);
        ctx.stroke();

        // Reset path for next segment to prevent opacity accumulation
        ctx.beginPath();
        ctx.moveTo(x, y);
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
        const now = new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
        setMessages([...messages, {
            id: Date.now().toString(),
            sender: "me",
            image: url,
            text: "ส่งภาพวาด 🎨",
            isSketch: true,
            timestamp: now
        }]);
        clearCanvas();
        setIsQuickDrawOpen(false);
    };

    if (!activeUser) return <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center">Loading...</div>;

    return (
        <div className="flex h-screen bg-[#FDFBF7] overflow-hidden">
            {/* Sidebar (Hidden on mobile usually, but kept simple here) */}
            <div className="w-80 border-r border-gray-200 bg-white/50 backdrop-blur hidden md:flex flex-col">
                <div className="p-6 border-b border-gray-100">
                    <h1 className="font-serif text-2xl font-bold text-charcoal">ข้อความ</h1>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {MOCK_USERS.slice(0, 5).map(u => (
                        <Link
                            href={`/chat/${u.id}`}
                            key={u.id}
                            className={`flex items-center gap-3 p-4 hover:bg-white transition-colors cursor-pointer ${u.id === activeUser.id ? 'bg-white border-l-4 border-purple-500' : ''}`}
                        >
                            <div className="w-12 h-12 rounded-full overflow-hidden border border-gray-200 shrink-0">
                                <img src={u.avatar} className="w-full h-full object-cover" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-baseline">
                                    <h3 className="font-bold text-sm text-charcoal truncate">{u.name}</h3>
                                    <span className="text-[10px] text-gray-400">10:30</span>
                                </div>
                                <p className="text-xs text-gray-500 truncate mt-1">
                                    {u.id === activeUser.id ? "น่าสนใจมาก ผมกำลัง..." : "ส่งรูปภาพให้คุณ"}
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col relative bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')]">
                {/* Header */}
                <header className="h-20 border-b border-gray-200/50 bg-white/80 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-20">
                    <div className="flex items-center gap-4">
                        <Link href="/matching" className="md:hidden p-2 -ml-2 hover:bg-gray-100 rounded-full">
                            <ArrowLeft size={20} />
                        </Link>
                        <div className="relative">
                            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-sm">
                                <img src={activeUser.avatar} className="w-full h-full object-cover" />
                            </div>
                            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                        </div>
                        <div>
                            <h2 className="font-serif font-bold text-lg text-charcoal">{activeUser.name}</h2>
                            <p className="text-xs text-gray-500">{activeUser.role}</p>
                        </div>
                    </div>
                    <div className="flex gap-2 text-gray-400">
                        <button onClick={handleVoiceCall} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><Phone size={20} /></button>
                        <button onClick={handleVideoCall} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><Video size={20} /></button>

                        <div className="relative">
                            <button
                                onClick={() => setShowMenu(!showMenu)}
                                className="p-2 hover:bg-gray-100 rounded-full transition-colors text-charcoal"
                            >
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
                                            <UserIcon size={16} /> ดูโปรไฟล์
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
                    </div>
                </header>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {messages.map((msg) => (
                        <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`flex ${msg.sender === "me" ? "justify-end" : "justify-start"}`}
                        >
                            <div className={`max-w-[75%] md:max-w-[60%] flex gap-3 ${msg.sender === "me" ? "flex-row-reverse" : "flex-row"}`}>
                                {/* Avatar for 'them' */}
                                {msg.sender === "them" && (
                                    <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 mt-1">
                                        <img src={activeUser.avatar} className="w-full h-full object-cover" />
                                    </div>
                                )}

                                <div className={`flex flex-col ${msg.sender === "me" ? "items-end" : "items-start"}`}>
                                    <div className={`rounded-2xl p-4 shadow-sm ${msg.sender === "me"
                                        ? "bg-charcoal text-white rounded-tr-none"
                                        : "bg-white text-gray-800 rounded-tl-none border border-gray-100"
                                        }`}>
                                        {msg.image && (
                                            <img src={msg.image} alt="Shared" className={`rounded-xl mb-2 max-h-60 w-auto object-cover ${msg.isSketch ? 'bg-white p-2' : ''}`} />
                                        )}
                                        {msg.text && <p className="text-base font-sans leading-relaxed">{msg.text}</p>}
                                    </div>
                                    <span className="text-[10px] text-gray-400 mt-1 px-1">{msg.timestamp}</span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>

                {/* Sketch Drawer */}
                <AnimatePresence>
                    {isQuickDrawOpen && (
                        <motion.div
                            initial={isExpanded ? { opacity: 0, scale: 0.9 } : { height: 0 }}
                            animate={isExpanded ? { opacity: 1, scale: 1, height: "100vh" } : { height: 300 }}
                            exit={isExpanded ? { opacity: 0, scale: 0.9 } : { height: 0 }}
                            className={`bg-gray-50 border-gray-200 overflow-hidden shrink-0 transition-all duration-300 ${isExpanded
                                ? "fixed inset-0 z-50 flex flex-col items-center justify-center p-6 border-none"
                                : "relative border-t"
                                }`}
                        >
                            <div className="absolute top-4 right-4 z-10 flex gap-2">
                                <button
                                    onClick={() => {
                                        const canvas = canvasRef.current;
                                        const data = canvas?.toDataURL();
                                        setIsExpanded(!isExpanded);
                                        // Restore canvas content after resize
                                        setTimeout(() => {
                                            const newCanvas = canvasRef.current;
                                            const ctx = newCanvas?.getContext("2d");
                                            if (newCanvas && ctx && data) {
                                                const img = new Image();
                                                img.onload = () => ctx.drawImage(img, 0, 0);
                                                img.src = data;
                                            }
                                        }, 100);
                                    }}
                                    className="p-2 hover:bg-gray-200 rounded-full text-gray-500"
                                    title={isExpanded ? "ย่อหน้าจอ" : "ขยายเต็มจอ"}
                                >
                                    {isExpanded ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
                                </button>
                                <button onClick={() => setIsQuickDrawOpen(false)} className="p-2 hover:bg-gray-200 rounded-full text-gray-500"><X size={20} /></button>
                            </div>

                            <div className={`flex flex-col items-center justify-center ${isExpanded ? 'w-full h-full' : 'h-full p-4'}`}>
                                <div className={`bg-white shadow-inner border border-gray-300 rounded-xl overflow-hidden cursor-crosshair transition-all ${isExpanded ? 'w-full h-[80vh] shadow-2xl' : ''
                                    }`}>
                                    <canvas
                                        ref={canvasRef}
                                        width={isExpanded ? 1024 : 500}
                                        height={isExpanded ? 768 : 220}
                                        onMouseDown={startDrawing}
                                        onMouseMove={draw}
                                        onMouseUp={stopDrawing}
                                        onMouseLeave={stopDrawing}
                                        className="touch-none w-full h-full object-contain bg-[url('https://www.transparenttextures.com/patterns/graphy.png')]"
                                    />
                                </div>
                                <div className="flex flex-wrap gap-4 mt-6 items-center justify-between w-full px-4">
                                    {/* Tools */}
                                    <div className="flex items-center gap-2 bg-white px-2 py-2 rounded-full border border-gray-200 shadow-sm">
                                        <button onClick={() => setTool("pen")} className={`p-2 rounded-full transition-colors ${tool === "pen" ? "bg-charcoal text-white" : "text-gray-400 hover:bg-gray-100"}`} title="ปากกา">
                                            <PenTool size={18} />
                                        </button>
                                        <button onClick={() => setTool("pencil")} className={`p-2 rounded-full transition-colors ${tool === "pencil" ? "bg-charcoal text-white" : "text-gray-400 hover:bg-gray-100"}`} title="ดินสอ">
                                            <Pencil size={18} />
                                        </button>
                                        <button onClick={() => setTool("brush")} className={`p-2 rounded-full transition-colors ${tool === "brush" ? "bg-charcoal text-white" : "text-gray-400 hover:bg-gray-100"}`} title="พู่กัน">
                                            <Brush size={18} />
                                        </button>
                                        <button onClick={() => setTool("eraser")} className={`p-2 rounded-full transition-colors ${tool === "eraser" ? "bg-charcoal text-white" : "text-gray-400 hover:bg-gray-100"}`} title="ยางลบ">
                                            <Eraser size={18} />
                                        </button>
                                        <div className="w-px h-6 bg-gray-200 mx-1" />
                                        <input
                                            type="color"
                                            value={selectedColor}
                                            onChange={(e) => setSelectedColor(e.target.value)}
                                            className="w-8 h-8 rounded-full border-none cursor-pointer bg-transparent"
                                            title="เลือกสี"
                                        />
                                    </div>

                                    {/* Size Slider */}
                                    <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-gray-200 shadow-sm flex-1 max-w-xs">
                                        <span className="text-[10px] text-gray-400 uppercase font-bold">Size</span>
                                        <input
                                            type="range"
                                            min="1"
                                            max="20"
                                            value={brushSize}
                                            onChange={(e) => setBrushSize(parseInt(e.target.value))}
                                            className="flex-1 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-charcoal"
                                        />
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-2">
                                        <button onClick={clearCanvas} className="px-4 py-2 text-red-500 text-sm hover:underline">ล้าง</button>
                                        <button onClick={sendSketch} className="px-6 py-2 bg-charcoal text-white rounded-full flex items-center gap-2 font-bold shadow-lg hover:bg-black transition-colors transform hover:scale-105">
                                            <Send size={16} /> ส่ง
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Input Area */}
                <div className="p-4 bg-white/80 backdrop-blur-md border-t border-gray-200 flex items-center gap-3">
                    <button
                        onClick={() => setIsQuickDrawOpen(!isQuickDrawOpen)}
                        className={`p-3 rounded-full transition-colors ${isQuickDrawOpen ? 'bg-gray-200 text-charcoal' : 'hover:bg-gray-100 text-gray-500'}`}
                        title="วาดรูป"
                    >
                        <PenTool size={20} />
                    </button>
                    <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        accept="image/*"
                        onChange={handleFileUpload}
                    />
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="p-3 hover:bg-gray-100 rounded-full text-gray-500 transition-colors"
                    >
                        <ImageIcon size={20} />
                    </button>

                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                        placeholder="พิมพ์ข้อความ..."
                        className="flex-1 bg-gray-100 border-transparent focus:bg-white focus:border-gray-300 border px-6 py-3 rounded-full focus:outline-none transition-all"
                    />

                    <button
                        onClick={sendMessage}
                        disabled={!input.trim()}
                        className="p-3 bg-gradient-to-tr from-pink-500 to-purple-600 text-white rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale"
                    >
                        <Send size={20} />
                    </button>
                </div>

                {/* Call Overlay */}
                <AnimatePresence>
                    {isCalling && (
                        <motion.div
                            initial={{ opacity: 0, y: "100%" }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: "100%" }}
                            className="fixed inset-0 z-50 bg-gray-900/95 flex flex-col items-center justify-center text-white"
                        >
                            {/* Background Pulsing Effect */}
                            <div className="absolute inset-0 overflow-hidden flex items-center justify-center opacity-20 pointer-events-none">
                                <motion.div
                                    animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0, 0.3] }}
                                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                                    className="w-[500px] h-[500px] rounded-full bg-pink-500 blur-3xl"
                                />
                                <motion.div
                                    animate={{ scale: [1.2, 0.8, 1.2], opacity: [0.3, 0, 0.3] }}
                                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                                    className="w-[400px] h-[400px] rounded-full bg-purple-500 blur-3xl absolute"
                                />
                            </div>

                            {/* User Info */}
                            <div className="relative z-10 flex flex-col items-center gap-6 mb-20">
                                <div className="relative">
                                    <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white/20 shadow-2xl relative z-10">
                                        <img src={activeUser?.avatar} className="w-full h-full object-cover" />
                                    </div>
                                    {/* Ring Animation */}
                                    <motion.div
                                        animate={{ scale: [1, 1.3], opacity: [0.5, 0] }}
                                        transition={{ duration: 2, repeat: Infinity }}
                                        className="absolute inset-0 rounded-full border border-white/30 z-0"
                                    />
                                    <motion.div
                                        animate={{ scale: [1, 1.3], opacity: [0.5, 0] }}
                                        transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                                        className="absolute inset-0 rounded-full border border-white/30 z-0"
                                    />
                                </div>

                                <div className="text-center">
                                    <h2 className="text-3xl font-serif font-bold mb-1">{activeUser?.name}</h2>
                                    <p className="text-white/60 text-lg flex items-center justify-center gap-2">
                                        {callType === "voice" ? <Phone size={16} /> : <Video size={16} />}
                                        {callType === "voice" ? "กำลังโทร..." : "กำลังวิดีโอคอล..."}
                                    </p>
                                </div>
                            </div>

                            {/* Controls */}
                            <div className="relative z-10 flex items-center gap-8">
                                <button
                                    onClick={() => setIsMuted(!isMuted)}
                                    className={`p-4 rounded-full backdrop-blur-md transition-all ${isMuted ? 'bg-white text-gray-900' : 'bg-white/10 hover:bg-white/20 text-white'}`}
                                >
                                    {isMuted ? <MicOff size={28} /> : <Mic size={28} />}
                                </button>

                                <button
                                    onClick={endCall}
                                    className="p-6 rounded-full bg-red-500 hover:bg-red-600 shadow-lg text-white transition-transform hover:scale-110"
                                >
                                    <PhoneOff size={32} />
                                </button>

                                {callType === "video" && (
                                    <button
                                        onClick={() => setIsVideoOff(!isVideoOff)}
                                        className={`p-4 rounded-full backdrop-blur-md transition-all ${isVideoOff ? 'bg-white text-gray-900' : 'bg-white/10 hover:bg-white/20 text-white'}`}
                                    >
                                        {isVideoOff ? <VideoOff size={28} /> : <Video size={28} />}
                                    </button>
                                )}
                                {callType === "voice" && (
                                    <button
                                        onClick={() => setCallType("video")}
                                        className="p-4 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-all"
                                    >
                                        <Video size={28} />
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
