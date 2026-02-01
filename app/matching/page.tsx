"use client";

import { useState, useEffect } from "react";
import { motion, useMotionValue, useTransform, AnimatePresence } from "framer-motion";
import { ArrowLeft, X, Heart, Star, Palette } from "lucide-react";
import Link from "next/link";
import { MOCK_USERS, User } from "@/lib/data";
import { useRouter } from "next/navigation";

// Isolate Card Logic for better Physics/Animation independence
const SwipeCard = ({
    profile,
    index,
    onSwipe
}: {
    profile: User;
    index: number;
    onSwipe: (dir: "left" | "right") => void;
}) => {
    const x = useMotionValue(0);
    const rotate = useTransform(x, [-200, 200], [-30, 30]);

    // Scale icons based on drag position
    const likeScale = useTransform(x, [50, 150], [1, 1.5]);
    const nopeScale = useTransform(x, [-150, -50], [1.5, 1]);

    const isTop = index === 0;

    const handleDragEnd = (event: any, info: any) => {
        if (info.offset.x > 100) {
            onSwipe("right");
        } else if (info.offset.x < -100) {
            onSwipe("left");
        }
    };

    return (
        <motion.div
            className="absolute w-[90%] max-w-sm h-full bg-black rounded-3xl overflow-hidden shadow-2xl border border-white/10"
            style={{
                scale: isTop ? 1 : 0.95,
                zIndex: 100 - index,
                y: isTop ? 0 : 20,
                x: isTop ? x : 0,
                rotate: isTop ? rotate : 0,
            }}
            drag={isTop ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={handleDragEnd}
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: isTop ? 1 : 0.95, opacity: 1, y: isTop ? 0 : 20 }}
            exit={{
                x: isTop ? (x.get() < 0 ? -1000 : 1000) : 0,
                opacity: 0,
                transition: { duration: 0.4, ease: "easeOut" }
            }}
        >
            {/* Full Height Artwork Image */}
            <div className="absolute inset-0 w-full h-full">
                <img
                    src={profile.artworks[0]?.src}
                    alt="Art"
                    className="w-full h-full object-cover pointer-events-none"
                />

                {/* Gradient Overlay for Readability */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/90" />

                {/* Action Overlays */}
                {isTop && (
                    <>
                        <motion.div style={{ opacity: x.get() > 50 ? 1 : 0, scale: likeScale }} className="absolute top-8 right-8 text-green-400 border-4 border-green-400 rounded-lg px-4 py-2 font-bold text-4xl rotate-12 bg-black/20 backdrop-blur-sm z-10">
                            LIKE
                        </motion.div>
                        <motion.div style={{ opacity: x.get() < -50 ? 1 : 0, scale: nopeScale }} className="absolute top-8 left-8 text-red-500 border-4 border-red-500 rounded-lg px-4 py-2 font-bold text-4xl -rotate-12 bg-black/20 backdrop-blur-sm z-10">
                            NOPE
                        </motion.div>
                    </>
                )}
            </div>

            {/* Info Overlay */}
            <div className="absolute bottom-0 w-full p-6 pb-8 bg-gradient-to-t from-black via-black/70 to-transparent pt-32">
                <div className="flex flex-col gap-1 relative z-10">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full border border-white/50 overflow-hidden shadow-md">
                            <img src={profile.avatar} className="w-full h-full object-cover" />
                        </div>
                        <div>
                            <h2 className="text-3xl font-serif font-bold text-white leading-tight drop-shadow-md">{profile.name}</h2>
                            <p className="text-sm text-pink-300 font-medium drop-shadow-sm">{profile.role}</p>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-3 pl-1">
                        {profile.tags.slice(0, 3).map(tag => (
                            <span key={tag} className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-[10px] text-gray-200 border border-white/10 shadow-sm">
                                {tag}
                            </span>
                        ))}
                    </div>

                    <p className="text-sm text-gray-300 italic mt-3 line-clamp-2 pl-3 border-l-2 border-pink-500/50 drop-shadow-sm">
                        "{profile.bio}"
                    </p>
                </div>
            </div>
        </motion.div>
    );
};

export default function MatchingPage() {
    const router = useRouter();
    const [profiles, setProfiles] = useState<User[]>(MOCK_USERS.slice(1));
    const [matchUser, setMatchUser] = useState<User | null>(null);
    const [currentUser, setCurrentUser] = useState<User | null>(null);

    useEffect(() => {
        const stored = localStorage.getItem("my_profile");
        if (stored) {
            setCurrentUser(JSON.parse(stored));
        } else {
            // Fallback to MOCK_USERS[5] if no local profile found (e.g. first visit)
            setCurrentUser(MOCK_USERS[5]);
        }
    }, []);

    const handleSwipe = (direction: "left" | "right") => {
        if (profiles.length === 0) return;

        const currentProfile = profiles[0];
        setProfiles(prev => prev.slice(1));

        if (direction === "right") {
            // Mock Match Logic: Match every 2nd like for demo
            if (Math.random() > 0.5) {
                setMatchUser(currentProfile);
            }
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white overflow-hidden relative font-sans">
            {/* Background Ambience */}
            {/* ... (rest of background) ... */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-[-20%] left-[-20%] w-[80vw] h-[80vw] bg-purple-900/30 rounded-full blur-[100px]" />
                <div className="absolute bottom-[-20%] right-[-20%] w-[80vw] h-[80vw] bg-pink-900/30 rounded-full blur-[100px]" />
            </div>

            {/* Header */}
            <header className="p-6 flex items-center justify-between relative z-10">
                <Link href="/profile/me" className="p-3 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
                    <X />
                </Link>
                <div className="flex items-center gap-2">
                    <Palette className="text-pink-500" />
                    <span className="font-serif text-xl font-bold">Art Match</span>
                </div>
                <div className="w-10" />
            </header>

            {/* Cards Container */}
            <div className="flex-1 flex flex-col items-center justify-center mt-4 h-[70vh] relative">
                <AnimatePresence>
                    {profiles.map((profile, index) => {
                        // Only render top 2 cards for performance
                        if (index > 1) return null;
                        return (
                            <SwipeCard
                                key={profile.id}
                                profile={profile}
                                index={index}
                                onSwipe={handleSwipe}
                            />
                        );
                    })}
                </AnimatePresence>

                {profiles.length === 0 && (
                    <div className="text-center p-8">
                        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                            <Star className="text-yellow-500" size={40} />
                        </div>
                        <h3 className="text-xl font-bold mb-2">ยังไม่พบศิลปินใหม่</h3>
                        <p className="text-gray-400 mb-6">ลองกลับมาใหม่ภายหลัง</p>
                        <button onClick={() => setProfiles(MOCK_USERS.slice(1))} className="text-purple-400 hover:text-purple-300 underline">
                            รีเฟรช
                        </button>
                    </div>
                )}
            </div>

            {/* Controls */}
            <div className="h-[15vh] flex items-center justify-center gap-6 relative z-20">
                <button
                    onClick={() => handleSwipe("left")}
                    className="w-16 h-16 bg-white/10 hover:bg-red-500/20 text-red-500 rounded-full flex items-center justify-center transition-all border border-white/5 hover:scale-110 active:scale-95"
                >
                    <X size={32} strokeWidth={3} />
                </button>
                <button
                    onClick={() => handleSwipe("right")}
                    className="w-20 h-20 bg-gradient-to-tr from-pink-500 to-purple-600 text-white rounded-full flex items-center justify-center shadow-lg shadow-purple-500/30 hover:scale-110 active:scale-95 transition-all"
                >
                    <Heart size={36} fill="white" />
                </button>
                <button className="w-16 h-16 bg-white/10 hover:bg-yellow-500/20 text-yellow-500 rounded-full flex items-center justify-center transition-all border border-white/5 hover:scale-110 active:scale-95">
                    <Star size={32} />
                </button>
            </div>

            {/* Match Overlay */}
            <AnimatePresence>
                {matchUser && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center p-8 text-center relative"
                    >
                        <button
                            onClick={() => setMatchUser(null)}
                            className="absolute top-8 right-8 text-white/50 hover:text-white transition-colors"
                        >
                            <X size={32} />
                        </button>
                        <motion.div
                            initial={{ scale: 0.5, rotate: -10 }}
                            animate={{ scale: 1, rotate: 0 }}
                            className="font-black text-6xl text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-500 italic mb-8"
                        >
                            IT'S A MATCH!
                        </motion.div>

                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-32 h-40 rounded-xl border-2 border-white/20 overflow-hidden bg-gray-800 rotate-[-5deg] shadow-2xl">
                                {/* Use Current User Profile */}
                                <img src={currentUser?.artworks[0]?.src || currentUser?.avatar} className="w-full h-full object-cover" />
                            </div>
                            <Heart size={48} className="text-pink-500 animate-pulse drop-shadow-lg" fill="#ec4899" />
                            <div className="w-32 h-40 rounded-xl border-2 border-white/20 overflow-hidden bg-gray-800 rotate-[5deg] shadow-2xl">
                                <img src={matchUser.artworks[0]?.src} className="w-full h-full object-cover" />
                            </div>
                        </div>

                        <p className="text-white text-lg mb-8 max-w-sm">
                            คุณและ <span className="font-bold text-pink-400">{matchUser.name}</span> ต่างสนใจในผลงานของกันและกัน!
                        </p>

                        <div className="flex flex-col gap-3 w-full max-w-xs">
                            <button onClick={() => router.push(`/chat/${matchUser.id}`)} className="w-full py-4 bg-white text-black font-bold rounded-full hover:bg-gray-100 transition-colors">
                                ส่งข้อความ
                            </button>
                            <button onClick={() => setMatchUser(null)} className="w-full py-4 bg-white/10 text-white font-medium rounded-full hover:bg-white/20 transition-colors">
                                ค้นหาต่อ
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
