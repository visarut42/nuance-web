"use client";

import { motion } from "framer-motion";
import { Pin, Lock, Globe, Trash2, MoreHorizontal, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Artwork } from "@/lib/data";

interface ArtworkCardProps {
    artwork: Artwork;
    index: number;
    isOwnProfile: boolean;
    onClick: () => void;
    onTogglePrivacy?: (id: string) => void;
    onDelete?: (id: string) => void;
}

export default function ArtworkCard({ artwork, index, isOwnProfile, onClick, onTogglePrivacy, onDelete }: ArtworkCardProps) {
    const [showMenu, setShowMenu] = useState(false);

    return (
        <motion.div
            layoutId={`artwork-${artwork.id}`}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            className="group relative aspect-square rounded-xl overflow-hidden shadow-md cursor-pointer bg-gray-100"
            onClick={onClick}
        >
            <img
                src={artwork.src}
                alt={artwork.title}
                className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 ${artwork.privacy === 'private' ? 'grayscale opacity-80' : ''}`}
            />

            {/* Indicators */}
            <div className="absolute top-2 right-2 flex gap-1 z-10">
                {index === 0 && (
                    <div className="bg-white/20 backdrop-blur-md p-1.5 rounded-full text-white shadow-sm" title="Pinned">
                        <Pin size={12} className="fill-white" />
                    </div>
                )}
                {artwork.privacy === 'private' && (
                    <div className="bg-charcoal/80 backdrop-blur-md p-1.5 rounded-full text-white shadow-sm" title="Private">
                        <Lock size={12} />
                    </div>
                )}
            </div>

            {/* Hover Overlay */}
            <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <h3 className="text-white text-sm font-serif truncate">{artwork.title}</h3>
                <p className="text-gray-300 text-[10px] truncate">{artwork.desc}</p>
            </div>

            {/* Management Menu - Only for Owner */}
            {isOwnProfile && (
                <div className="absolute top-2 left-2 z-20" onClick={(e) => e.stopPropagation()}>
                    <button
                        onClick={() => setShowMenu(!showMenu)}
                        className="p-1.5 bg-white/20 hover:bg-white/40 backdrop-blur-md rounded-full text-white transition-colors opacity-0 group-hover:opacity-100"
                    >
                        <MoreHorizontal size={16} />
                    </button>

                    {showMenu && (
                        <div className="absolute top-full left-0 mt-2 w-40 bg-white rounded-lg shadow-xl border border-gray-100 overflow-hidden text-left animate-in fade-in zoom-in-95 duration-200">
                            <button
                                onClick={() => { onTogglePrivacy?.(artwork.id); setShowMenu(false); }}
                                className="w-full px-3 py-2 text-xs text-charcoal hover:bg-gray-50 flex items-center gap-2"
                            >
                                {artwork.privacy === 'private' ? <Globe size={14} /> : <Lock size={14} />}
                                <span>{artwork.privacy === 'private' ? 'ตั้งเป็นสาธารณะ' : 'ตั้งเป็นส่วนตัว'}</span>
                            </button>
                            <div className="h-px bg-gray-100" />
                            <button
                                onClick={() => {
                                    if (confirm("คุณแน่ใจหรือไม่ที่จะลบผลงานนี้?")) {
                                        onDelete?.(artwork.id);
                                    }
                                    setShowMenu(false);
                                }}
                                className="w-full px-3 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2"
                            >
                                <Trash2 size={14} /> <span>ลบผลงาน</span>
                            </button>
                        </div>
                    )}
                </div>
            )}
        </motion.div>
    );
}
