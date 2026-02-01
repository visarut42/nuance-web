"use client";

import { useState, use } from "react";
import { ArrowLeft, Search, UserPlus, MessageCircle, MoreVertical } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MOCK_USERS, User } from "@/lib/data";
import { useChat } from "@/context/ChatContext";

export default function FriendsPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params);
    const router = useRouter();
    const { openChat } = useChat();
    const [searchQuery, setSearchQuery] = useState("");

    // Simulate getting friends list (using MOCK_USERS for demo)
    // in a real app, this would filter based on connection status
    const friends = MOCK_USERS.filter(u =>
        u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.role.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <main className="min-h-screen bg-[#FDFBF7] text-charcoal pb-20">
            {/* Header */}
            <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200 px-4 h-16 flex items-center gap-4">
                <button
                    onClick={() => router.back()}
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                    <ArrowLeft size={20} />
                </button>
                <h1 className="text-lg font-serif font-bold">เพื่อนทั้งหมด</h1>
            </header>

            <div className="max-w-3xl mx-auto p-4">
                {/* Search Bar */}
                <div className="relative mb-6">
                    <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-gray-400">
                        <Search size={18} />
                    </div>
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="ค้นหาเพื่อน..."
                        className="w-full bg-white border border-gray-200 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-purple-300 transition-colors shadow-sm"
                    />
                </div>

                {/* Friends List */}
                <div className="space-y-4">
                    {friends.map((friend) => (
                        <div key={friend.id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4 transition-transform hover:scale-[1.01]">
                            <Link href={`/profile/${friend.id}`} className="shrink-0">
                                <div className="w-14 h-14 rounded-full overflow-hidden border border-gray-200">
                                    <img src={friend.avatar} alt={friend.name} className="w-full h-full object-cover" />
                                </div>
                            </Link>

                            <div className="flex-1 min-w-0">
                                <Link href={`/profile/${friend.id}`}>
                                    <h3 className="font-bold text-gray-800 hover:text-purple-600 transition-colors">{friend.name}</h3>
                                </Link>
                                <p className="text-xs text-gray-500 truncate">{friend.role}</p>
                                <div className="flex gap-2 mt-1">
                                    {friend.tags.slice(0, 2).map(tag => (
                                        <span key={tag} className="text-[10px] bg-gray-50 text-gray-500 px-2 py-0.5 rounded-full">
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => openChat({ name: friend.name, avatar: friend.avatar })}
                                    className="p-2 text-gray-400 hover:text-charcoal hover:bg-gray-100 rounded-full transition-colors"
                                    title="ส่งข้อความ"
                                >
                                    <MessageCircle size={20} />
                                </button>
                                <button className="p-2 text-gray-400 hover:text-charcoal hover:bg-gray-100 rounded-full transition-colors">
                                    <MoreVertical size={20} />
                                </button>
                            </div>
                        </div>
                    ))}

                    {friends.length === 0 && (
                        <div className="text-center py-12 text-gray-400">
                            <p>ไม่พบรายชื่อเพื่อนที่ค้นหา</p>
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}
