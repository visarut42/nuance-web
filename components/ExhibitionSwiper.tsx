"use client";

import { useState } from "react";
import { motion, useMotionValue, useTransform, AnimatePresence } from "framer-motion";
import { X, Heart, MapPin, Users, Palette, Check } from "lucide-react";

interface Artwork {
    id: string;
    image: string;
    title: string;
    artist: string;
    matchPercent: number;
    distance: string;
    followers: string;
    tags: string[];
}

export default function ExhibitionSwiper() {
    const [cards, setCards] = useState<Artwork[]>([
        {
            id: "1",
            image: "/artworks/art-7484806_1280.jpg",
            title: "ช่างภาพอิสระ",
            artist: "Linlada K.",
            matchPercent: 95,
            distance: "2 กม.",
            followers: "12.5k",
            tags: ["พอร์ตเทรต", "ฟิล์ม"]
        },
        {
            id: "2",
            image: "/artworks/abstract-6893362_1280.jpg",
            title: "ดิจิทัลอาร์ตติส",
            artist: "Pakorn P.",
            matchPercent: 88,
            distance: "15 กม.",
            followers: "8.2k",
            tags: ["คอนเซปต์อาร์ต", "ไซไฟ"]
        },
        {
            id: "3",
            image: "/artworks/ai-generated-8512952_1280.jpg",
            title: "ภัณฑารักษ์",
            artist: "Sarah J.",
            matchPercent: 92,
            distance: "5 กม.",
            followers: "24k",
            tags: ["สมัยใหม่", "นามธรรม"]
        },
        {
            id: "4",
            image: "/artworks/watercolor-portrait-1052456_1280.webp",
            title: "ประติมากร",
            artist: "Kaelen T.",
            matchPercent: 70,
            distance: "30 กม.",
            followers: "4.1k",
            tags: ["งานปั้น", "มินิมอล"]
        },
        {
            id: "5",
            image: "/artworks/flowers-7492151_1280.jpg",
            title: "นักวาดภาพประกอบ",
            artist: "Mina W.",
            matchPercent: 85,
            distance: "8 กม.",
            followers: "15k",
            tags: ["สีน้ำ", "ธรรมชาติ"]
        },
        {
            id: "6",
            image: "/artworks/botanical-7498322_1280.jpg",
            title: "ครีเอทีฟไดเรกเตอร์",
            artist: "Alex R.",
            matchPercent: 78,
            distance: "12 กม.",
            followers: "6.5k",
            tags: ["แบรนด์ดิ้ง", "UI/UX"]
        },
    ]);

    const removeCard = (id: string, result: 'like' | 'pass') => {
        setCards((prev) => prev.filter((card) => card.id !== id));
        console.log(`User ${result} card ${id}`);
    };

    return (
        <div className="relative w-full h-[650px] flex flex-col items-center justify-center overflow-hidden bg-transparent">
            <div className="relative w-full h-full flex items-center justify-center">
                <AnimatePresence>
                    {cards.map((card, index) => (
                        <Card
                            key={card.id}
                            data={card}
                            active={index === cards.length - 1}
                            removeCard={removeCard}
                        />
                    ))}
                </AnimatePresence>
                {cards.length === 0 && (
                    <div className="text-charcoal/60 text-center animate-pulse">
                        <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center">
                            <Users size={32} className="text-gray-400" />
                        </div>
                        <h3 className="text-xl font-serif font-semibold">ไม่มีโปรไฟล์ใหม่ในขณะนี้</h3>
                        <p className="text-sm">กลับมาใหม่ภายหลังเพื่อค้นหาศิลปินเพิ่มเติม</p>
                    </div>
                )}
            </div>

            {/* Control Buttons (Visible only when cards exist) */}
            {cards.length > 0 && (
                <div className="absolute bottom-4 flex gap-6 z-20">
                    <button
                        onClick={() => removeCard(cards[cards.length - 1].id, 'pass')}
                        className="w-14 h-14 bg-white rounded-full shadow-lg text-red-500 flex items-center justify-center hover:scale-110 transition-transform"
                    >
                        <X size={24} strokeWidth={3} />
                    </button>
                    <button
                        onClick={() => removeCard(cards[cards.length - 1].id, 'like')}
                        className="w-14 h-14 bg-charcoal rounded-full shadow-lg text-green-400 flex items-center justify-center hover:scale-110 transition-transform"
                    >
                        <Heart size={24} fill="currentColor" />
                    </button>
                </div>
            )}
        </div>
    );
}

function Card({ data, active, removeCard }: { data: Artwork; active: boolean; removeCard: (id: string, result: 'like' | 'pass') => void }) {
    const x = useMotionValue(0);
    const rotate = useTransform(x, [-200, 200], [-10, 10]);
    const opacity = useTransform(x, [-150, 0, 150], [0.5, 1, 0.5]);
    const scale = active ? 1 : 0.95;

    // Text overlays opacity
    const likeOpacity = useTransform(x, [50, 150], [0, 1]);
    const nopeOpacity = useTransform(x, [-50, -150], [0, 1]);

    const handleDragEnd = (_: any, info: any) => {
        if (info.offset.x > 100) {
            removeCard(data.id, 'like');
        } else if (info.offset.x < -100) {
            removeCard(data.id, 'pass');
        }
    };

    return (
        <motion.div
            style={{ x, rotate, opacity, scale, zIndex: active ? 10 : 1 }}
            drag={active ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={handleDragEnd}
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: active ? 1 : 0.95, opacity: 1, y: 0 }}
            exit={{ x: x.get() < 0 ? -300 : 300, opacity: 0, transition: { duration: 0.2 } }}
            className={`absolute w-[340px] h-[520px] rounded-3xl overflow-hidden shadow-2xl bg-white cursor-grab active:cursor-grabbing border [borer-width:1px] border-white/20 select-none`}
        >
            <div className="relative h-full w-full">
                <img src={data.image} alt={data.title} className="h-full w-full object-cover pointer-events-none select-none" />

                {/* Gradient for text readability */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/90" />

                {/* LIKE / NOPE Overlays */}
                <motion.div style={{ opacity: likeOpacity, rotate: -15 }} className="absolute top-10 left-8 border-4 border-green-400 rounded-lg px-4 py-1 z-30">
                    <span className="text-green-400 font-black text-3xl tracking-widest uppercase">ชอบ</span>
                </motion.div>
                <motion.div style={{ opacity: nopeOpacity, rotate: 15 }} className="absolute top-10 right-8 border-4 border-red-500 rounded-lg px-4 py-1 z-30">
                    <span className="text-red-500 font-black text-3xl tracking-widest uppercase">ไม่ชอบ</span>
                </motion.div>

                {/* Card Content */}
                <div className="absolute bottom-0 left-0 w-full p-6 text-white pb-20">
                    <div className="flex justify-between items-end mb-2">
                        <div>
                            <h2 className="text-3xl font-serif font-bold leading-none mb-1">{data.artist}</h2>
                            <div className="flex items-center gap-2 text-sm text-gray-300">
                                <Palette size={14} />
                                <span>{data.title}</span>
                            </div>
                        </div>
                        <div className="text-center">
                            <span className="block text-2xl font-bold text-green-400">{data.matchPercent}%</span>
                            <span className="text-[10px] uppercase tracking-wider opacity-70">แมทช์</span>
                        </div>
                    </div>

                    <div className="flex gap-4 mt-4 mb-4 text-sm font-medium">
                        <div className="flex items-center gap-1 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full">
                            <MapPin size={12} /> {data.distance}
                        </div>
                        <div className="flex items-center gap-1 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full">
                            <Users size={12} /> {data.followers} ผู้ติดตาม
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {data.tags.map(tag => (
                            <span key={tag} className="text-[10px] bg-black/40 px-2 py-1 rounded text-gray-200">
                                #{tag}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
