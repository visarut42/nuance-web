"use client";

import { useState, useRef, useEffect } from "react";
import { X, Heart, MessageCircle, Send, MoreHorizontal, Lock, Globe, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Artwork, User, MOCK_USERS } from "@/lib/data";
import Link from "next/link";

interface ArtworkModalProps {
    artwork: Artwork;
    artist: User;
    isOpen: boolean;
    onClose: () => void;
    isOwnProfile?: boolean;
    onTogglePrivacy?: (id: string) => void;
    onDelete?: (id: string) => void;
}

interface Comment {
    id: string;
    user: string;
    avatar: string;
    text: string;
    timestamp: string;
    isLiked: boolean;
}

export default function ArtworkModal({ artwork, artist, isOpen, onClose, isOwnProfile, onTogglePrivacy, onDelete }: ArtworkModalProps) {
    const [comments, setComments] = useState<Comment[]>([]);
    const [newComment, setNewComment] = useState("");
    const [showMenu, setShowMenu] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const commentsEndRef = useRef<HTMLDivElement>(null);

    const handleAddComment = () => {
        if (!newComment.trim()) return;
        setComments([...comments, {
            id: Date.now().toString(),
            user: "คุณ",
            avatar: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100&q=80", // Placeholder for current user
            text: newComment,
            timestamp: "เมื่อสักครู่",
            isLiked: false
        }]);
        setNewComment("");
        // Scroll to bottom after adding
        setTimeout(() => commentsEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    };

    const handleReply = (username: string) => {
        setNewComment(`@${username} `);
        inputRef.current?.focus();
    };

    const handleToggleLike = (commentId: string) => {
        setComments(prev => prev.map(c =>
            c.id === commentId ? { ...c, isLiked: !c.isLiked } : c
        ));
    };

    const renderWithMentions = (text: string) => {
        // Regex to capture @Name (single word or Name Surname)
        // Matches @ followed by word chars, optionally followed by space and more word chars/dots
        const regex = /(@[a-zA-Z0-9_\.]+(?: [a-zA-Z0-9_\.]+)?)/g;
        const parts = text.split(regex);

        return parts.map((part, index) => {
            if (part.startsWith('@')) {
                const name = part.substring(1).trim();
                const matchedUser = MOCK_USERS.find(u => u.name === name);
                const userId = matchedUser ? matchedUser.id : '1'; // Default to ID 1 if not found

                return (
                    <Link
                        key={index}
                        href={`/profile/${userId}`}
                        onClick={(e) => e.stopPropagation()} // Prevent modal click
                        className="text-pink-500 hover:underline font-bold"
                    >
                        {part}
                    </Link>
                );
            }
            return <span key={index}>{part}</span>;
        });
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 md:p-8">
                    {/* Close Button */}
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-white/70 hover:text-white z-[110]"
                    >
                        <X size={32} />
                    </button>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-black w-full max-w-6xl h-[85vh] rounded-xl overflow-hidden flex flex-col md:flex-row shadow-2xl"
                        onClick={(e) => { e.stopPropagation(); setShowMenu(false); }}
                    >
                        {/* Left: Image Area */}
                        <div className="flex-1 bg-black flex items-center justify-center relative overflow-hidden group">
                            <img
                                src={artwork.src}
                                alt={artwork.title}
                                className="max-w-full max-h-full object-contain"
                            />
                        </div>

                        {/* Right: Sidebar (Details & Comments) */}
                        <div className="w-full md:w-[400px] bg-white flex flex-col shrink-0 h-full">
                            {/* Header */}
                            <div className="p-4 border-b border-gray-100 flex items-center justify-between relative">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-200">
                                        <img src={artist.avatar} alt={artist.name} className="w-full h-full object-cover" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-sm text-charcoal">{artist.name}</h3>
                                        <p className="text-xs text-gray-500">{artwork.title}</p>
                                    </div>
                                </div>

                                {isOwnProfile && (
                                    <div className="relative">
                                        <button
                                            onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); }}
                                            className="text-gray-400 hover:text-charcoal p-2 rounded-full hover:bg-gray-100 transition-colors"
                                        >
                                            <MoreHorizontal size={20} />
                                        </button>

                                        {showMenu && (
                                            <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-20 text-left">
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); onTogglePrivacy?.(artwork.id); setShowMenu(false); }}
                                                    className="w-full px-4 py-3 text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700"
                                                >
                                                    {artwork.privacy === 'private' ? <Globe size={16} /> : <Lock size={16} />}
                                                    {artwork.privacy === 'private' ? 'ตั้งเป็นสาธารณะ' : 'ตั้งเป็นส่วนตัว'}
                                                </button>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        if (confirm("คุณแน่ใจหรือไม่ที่จะลบผลงานนี้?")) {
                                                            onDelete?.(artwork.id);
                                                            onClose(); // Close modal after delete
                                                        }
                                                        setShowMenu(false);
                                                    }}
                                                    className="w-full px-4 py-3 text-sm hover:bg-red-50 flex items-center gap-2 text-red-500"
                                                >
                                                    <Trash2 size={16} /> ลบผลงาน
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Scrollable Content */}
                            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                                <p className="text-sm text-gray-800 mb-6 leading-relaxed">
                                    {artwork.desc} <span className="text-blue-500 cursor-pointer">#ศิลปะ</span> <span className="text-blue-500 cursor-pointer">#{artist.role.replace(' ', '')}</span>
                                </p>

                                {/* Stats/Actions */}
                                <div className="flex justify-between items-center text-sm text-gray-500 mb-4 pb-4 border-b border-gray-100">
                                    <div className="flex gap-4">
                                        <span>342 ถูกใจ</span>
                                        <span>12 ความคิดเห็น</span>
                                    </div>
                                    <span>2 แชร์</span>
                                </div>

                                {/* Comments List */}
                                <div className="space-y-4">
                                    {comments.map(comment => (
                                        <div key={comment.id} className="flex gap-3">
                                            <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 mt-1">
                                                <img src={comment.avatar} alt={comment.user} className="w-full h-full object-cover" />
                                            </div>
                                            <div className="flex-1">
                                                <div className="bg-gray-100 rounded-2xl px-3 py-2 inline-block">
                                                    <span className="font-bold text-xs text-charcoal block mb-0.5">{comment.user}</span>
                                                    <p className="text-sm text-gray-800">{renderWithMentions(comment.text)}</p>
                                                </div>
                                                <div className="flex gap-3 text-xs text-gray-500 mt-1 ml-2">
                                                    <button
                                                        onClick={() => handleToggleLike(comment.id)}
                                                        className={`transition-colors ${comment.isLiked ? 'text-red-500' : 'hover:text-pink-500'}`}
                                                    >
                                                        <Heart size={14} className={comment.isLiked ? "fill-current" : ""} />
                                                    </button>
                                                    <button onClick={() => handleReply(comment.user)} className="hover:underline">ตอบกลับ</button>
                                                    <span>{comment.timestamp}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    <div ref={commentsEndRef} />
                                </div>
                            </div>

                            {/* Footer: Interactions & Input */}
                            <div className="p-4 border-t border-gray-100 bg-white">
                                <div className="flex gap-2 mb-3">
                                    <button className="flex items-center gap-2 text-gray-600 hover:text-red-500 transition-colors flex-1 justify-center py-1">
                                        <Heart size={20} /> <span className="text-sm font-medium">ถูกใจ</span>
                                    </button>
                                    <button className="flex items-center gap-2 text-gray-600 hover:text-blue-500 transition-colors flex-1 justify-center py-1">
                                        <MessageCircle size={20} /> <span className="text-sm font-medium">แสดงความเห็น</span>
                                    </button>
                                    <button className="flex items-center gap-2 text-gray-600 hover:text-green-500 transition-colors flex-1 justify-center py-1">
                                        <Send size={20} className="-rotate-45" /> <span className="text-sm font-medium">แชร์</span>
                                    </button>
                                </div>

                                <div className="flex gap-2 items-center">
                                    <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200 shrink-0">
                                        <img src="https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100&q=80" alt="Me" className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex-1 relative">
                                        <input
                                            ref={inputRef}
                                            type="text"
                                            value={newComment}
                                            onChange={(e) => setNewComment(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                                            placeholder="เขียนความคิดเห็น..."
                                            className="w-full bg-gray-100 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300"
                                        />
                                        <button
                                            onClick={handleAddComment}
                                            disabled={!newComment.trim()}
                                            className="absolute right-2 top-1/2 -translate-y-1/2 text-charcoal disabled:text-gray-400"
                                        >
                                            <Send size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
