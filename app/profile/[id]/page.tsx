"use client";

import { motion } from "framer-motion";
import { ArrowLeft, MessageCircle, UserPlus, Pin, Sparkles, Palette, CheckCircle, Clock, Edit, Settings, MoreHorizontal, UserMinus, Star } from "lucide-react";
import Link from "next/link";
import React, { use, useEffect, useState, useRef } from "react";
import { MOCK_USERS, User, Artwork } from "@/lib/data";
import { useChat } from "@/context/ChatContext";
import ArtworkModal from "@/components/ArtworkModal";
import ArtworkCard from "@/components/ArtworkCard";
import { useRouter } from "next/navigation";
import { resizeImage } from "@/utils/imageUtils";

export default function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params);
    const router = useRouter();
    const [artist, setArtist] = useState<User | null>(null);
    const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(null);
    const { openChat } = useChat();
    const [showMenu, setShowMenu] = useState(false);
    const [activeTab, setActiveTab] = useState('all');
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const [uploadingFile, setUploadingFile] = useState<File | null>(null);
    const [uploadPreview, setUploadPreview] = useState<string | null>(null);
    const [newTitle, setNewTitle] = useState("");
    const [newDesc, setNewDesc] = useState("");

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setUploadingFile(file);
            setUploadPreview(URL.createObjectURL(file));
            setNewTitle("");
            setNewDesc("");
        }
        // Reset input so same file can be selected again if needed
        e.target.value = "";
    };

    const handleCloseUpload = () => {
        setUploadingFile(null);
        if (uploadPreview) URL.revokeObjectURL(uploadPreview);
        setUploadPreview(null);
        setNewTitle("");
        setNewDesc("");
    };

    const handleConfirmUpload = async () => {
        if (!uploadingFile || !artist) return;

        try {
            const resizedImage = await resizeImage(uploadingFile, 800);

            const newArtwork: Artwork = {
                id: `new-${Date.now()}`,
                title: newTitle || "ผลงานใหม่",
                desc: newDesc,
                src: resizedImage,
                artistId: artist.id,
                privacy: 'public'
            };

            const updatedArtist = {
                ...artist,
                artworks: [newArtwork, ...artist.artworks],
                stats: {
                    ...artist.stats,
                    works: artist.stats.works + 1
                }
            };

            updateArtistState(updatedArtist);
            handleCloseUpload();
            alert("อัพโหลดเรียบร้อย!");
        } catch (error) {
            console.error("Upload failed", error);
            alert("เกิดข้อผิดพลาดในการอัพโหลดภาพ");
        }
    };

    const handleTogglePrivacy = (artworkId: string) => {
        if (!artist) return;

        // Find the artwork to toggle and update its privacy
        const updatedArtworks = artist.artworks.map(art => {
            if (art.id === artworkId) {
                const newPrivacy = art.privacy === 'private' ? 'public' : 'private';
                return { ...art, privacy: newPrivacy as 'public' | 'private' };
            }
            return art;
        });

        const updatedArtist = { ...artist, artworks: updatedArtworks };
        updateArtistState(updatedArtist);

        // If the modal is open for this artwork, update the selected artwork as well so the UI refreshes
        if (selectedArtwork && selectedArtwork.id === artworkId) {
            setSelectedArtwork(updatedArtworks.find(a => a.id === artworkId) || null);
        }
    };

    const handleDelete = (artworkId: string) => {
        if (!artist) return;

        const updatedArtworks = artist.artworks.filter(art => art.id !== artworkId);

        const updatedArtist = {
            ...artist,
            artworks: updatedArtworks,
            stats: { ...artist.stats, works: updatedArtworks.length }
        };
        updateArtistState(updatedArtist);

        // Close modal if open
        if (selectedArtwork && selectedArtwork.id === artworkId) {
            setSelectedArtwork(null);
        }
    };

    const updateArtistState = (updatedArtist: User) => {
        setArtist(updatedArtist);
        localStorage.setItem("my_profile", JSON.stringify(updatedArtist));
    };

    const handleAddCloseFriend = () => {
        alert("เพิ่มเป็นเพื่อนสนิทเรียบร้อยแล้ว!");
        setShowMenu(false);
    };

    const handleUnfriend = () => {
        if (confirm("คุณต้องการเลิกเป็นเพื่อนกับคนนี้ใช่หรือไม่?")) {
            alert("เลิกเป็นเพื่อนเรียบร้อยแล้ว");
        }
        setShowMenu(false);
    };

    useEffect(() => {
        if (resolvedParams.id === 'me') {
            const storedProfile = localStorage.getItem("my_profile");
            if (storedProfile) {
                const parsed = JSON.parse(storedProfile);
                if (!parsed.stats.collabScore) parsed.stats.collabScore = 100;
                if (!parsed.availability) parsed.availability = 'available';
                setArtist(parsed);
            } else {
                setArtist(MOCK_USERS[0]);
            }
        } else if (resolvedParams.id) {
            const found = MOCK_USERS.find(u => u.id === resolvedParams.id);
            setArtist(found || MOCK_USERS[0]);
        }
    }, [resolvedParams.id]);

    if (!artist) return <div className="min-h-screen flex items-center justify-center bg-[#FDFBF7]">Loading...</div>;

    const availabilityConfig = {
        available: { color: "text-green-600 bg-green-50", icon: CheckCircle, label: "พร้อมรับงาน" },
        looking: { color: "text-blue-600 bg-blue-50", icon: Sparkles, label: "หาคนคอลแลบ" },
        busy: { color: "text-orange-600 bg-orange-50", icon: Clock, label: "คิวเต็ม" }
    };

    const status = availabilityConfig[artist.availability as keyof typeof availabilityConfig] || availabilityConfig.available;
    const StatusIcon = status.icon;
    const isOwnProfile = resolvedParams.id === 'me';

    return (
        <main className="min-h-screen bg-[#FDFBF7] text-charcoal overflow-hidden pb-20">
            {/* Hidden File Input */}
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                className="hidden"
                accept="image/*"
            />

            {/* Cover Image */}
            <div className="h-64 w-full bg-slate-200 relative overflow-hidden">
                <img
                    src={artist.artworks[0]?.src || "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=1600&h=400&fit=crop"}
                    alt="Cover"
                    className="w-full h-full object-cover opacity-80 blur-sm scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#FDFBF7] to-transparent" />

                <button
                    onClick={() => router.back()}
                    className="absolute top-6 left-6 p-2 bg-white/50 backdrop-blur-md rounded-full hover:bg-white transition-colors z-20"
                >
                    <ArrowLeft size={24} />
                </button>
            </div>

            <div className="max-w-7xl mx-auto px-4 -mt-20 relative z-10">
                <div className="flex flex-col md:flex-row gap-8 items-start">

                    {/* Profile Card (Left Sidebar) */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="w-full md:w-80 glass p-6 rounded-3xl shrink-0 text-center relative"
                    >
                        <div className="w-32 h-32 mx-auto rounded-full p-1 bg-white shadow-xl -mt-20 mb-4 overflow-hidden relative">
                            <img src={artist.avatar} alt={artist.name} className="w-full h-full object-cover rounded-full" />
                        </div>

                        {/* Availability Badge */}
                        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2 ${status.color}`}>
                            <StatusIcon size={12} /> {status.label}
                        </div>

                        <h1 className="text-2xl font-serif font-bold">{artist.name}</h1>
                        <p className="text-xs text-gray-500 uppercase tracking-widest mt-1">{artist.role}</p>
                        <p className="text-sm text-gray-400 mt-1">{artist.location}</p>

                        <div className="grid grid-cols-3 gap-2 my-6 border-y border-gray-100 py-4">
                            <div className="text-center">
                                <span className="block font-bold text-xl">{artist.stats.works}</span>
                                <span className="text-[10px] text-gray-400 uppercase">ผลงาน</span>
                            </div>
                            <div className="text-center">
                                <span className="block font-bold text-xl">{artist.stats.followers}</span>
                                <span className="text-[10px] text-gray-400 uppercase">ผู้ติดตาม</span>
                            </div>
                            <div className="text-center">
                                <span className="block font-bold text-xl text-purple-600">{artist.stats.collabScore || 0}</span>
                                <span className="text-[10px] text-gray-400 uppercase">Collab Score</span>
                            </div>
                        </div>

                        <p className="text-gray-600 font-serif italic text-sm mb-6 leading-relaxed">
                            "{artist.bio}"
                        </p>

                        <div className="flex gap-2 justify-center mb-6 flex-wrap">
                            {artist.tags.map(tag => (
                                <span key={tag} className="text-[10px] uppercase tracking-wider px-3 py-1 bg-gray-100 rounded-full text-gray-600">
                                    {tag}
                                </span>
                            ))}
                        </div>

                        <div className="flex flex-col gap-3">
                            <button
                                className="w-full bg-gradient-to-r from-pink-500 to-purple-500 text-white font-bold py-3 rounded-xl shadow-lg hover:scale-[1.02] transition-transform flex items-center justify-center gap-2"
                                onClick={() => router.push("/matching")}
                            >
                                <Palette size={18} /> ค้นหาคู่แมตช์
                            </button>

                            {isOwnProfile ? (
                                <div className="space-y-6">
                                    <button
                                        onClick={() => router.push("/profile/edit")}
                                        className="w-full py-3 bg-white border border-gray-200 text-charcoal font-bold rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 shadow-sm"
                                    >
                                        <Edit size={16} /> แก้ไขโปรไฟล์
                                    </button>

                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-gray-400">
                                            <Sparkles size={16} />
                                        </div>
                                        <input
                                            type="text"
                                            className="w-full bg-white border border-gray-200 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:border-purple-300 transition-colors"
                                            placeholder="ค้นหาแฮชแท็ก หรือเพื่อน..."
                                        />
                                    </div>

                                    {/* Friends List */}
                                    <div className="text-left">
                                        <div className="flex items-center justify-between mb-2">
                                            <h3 className="font-bold text-sm text-charcoal">เพื่อน ({artist.stats.following})</h3>
                                            <button
                                                className="text-[10px] text-purple-600 hover:underline"
                                                onClick={() => router.push(`/profile/${artist.id}/friends`)}
                                            >
                                                ดูทั้งหมด
                                            </button>
                                        </div>
                                        <div className="flex -space-x-2 overflow-hidden py-1">
                                            {MOCK_USERS.slice(1, 5).map((u) => (
                                                <Link href={`/profile/${u.id}`} key={u.id} className="inline-block h-8 w-8 rounded-full ring-2 ring-white hover:z-10 hover:scale-110 transition-transform">
                                                    <img src={u.avatar} alt={u.name} className="h-full w-full object-cover rounded-full" />
                                                </Link>
                                            ))}
                                            <div className="h-8 w-8 rounded-full bg-gray-100 ring-2 ring-white flex items-center justify-center text-[10px] text-gray-500 font-bold z-0">
                                                +{artist.stats.following > 4 ? artist.stats.following - 4 : 2}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Inbox */}
                                    <div className="text-left bg-white/50 rounded-xl p-3 border border-gray-100">
                                        <div className="flex items-center justify-between mb-3">
                                            <h3 className="font-bold text-sm text-charcoal flex items-center gap-1">
                                                <MessageCircle size={14} /> กล่องข้อความ
                                            </h3>
                                        </div>
                                        <div className="space-y-3">
                                            {MOCK_USERS.slice(0, 2).map((u, i) => (
                                                <Link href={`/chat/${u.id}`} key={u.id} className="flex items-center gap-2 group cursor-pointer">
                                                    <div className="relative">
                                                        <div className="w-8 h-8 rounded-full overflow-hidden">
                                                            <img src={u.avatar} className="w-full h-full object-cover" />
                                                        </div>
                                                        {i === 0 && <div className="absolute bottom-0 right-0 w-2 h-2 bg-green-500 rounded-full border border-white"></div>}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-xs font-bold text-gray-800 truncate group-hover:text-purple-600 transition-colors">{u.name}</p>
                                                        <p className="text-[10px] text-gray-500 truncate">{i === 0 ? "สนใจร่วมงานครับ..." : "ขอบคุณมากครับ!"}</p>
                                                    </div>
                                                </Link>
                                            ))}
                                        </div>
                                        <Link href="/chat/1" className="block text-center text-[10px] text-gray-400 mt-3 hover:text-charcoal transition-colors">
                                            ดูข้อความเก่าทั้งหมด
                                        </Link>
                                    </div>
                                </div>
                            ) : (
                                /* Action Buttons for OTHER profiles */
                                <div className="flex gap-2">
                                    <button className="flex-1 bg-charcoal text-white py-3 rounded-xl font-medium text-sm hover:bg-black transition-colors flex items-center justify-center gap-2">
                                        <UserPlus size={16} /> ติดตาม
                                    </button>
                                    <button
                                        onClick={() => openChat({ name: artist.name, avatar: artist.avatar })}
                                        className="flex-1 bg-white border border-gray-200 text-charcoal py-3 rounded-xl font-medium text-sm hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                                    >
                                        <MessageCircle size={16} /> แชท
                                    </button>

                                    <div className="relative">
                                        <button
                                            onClick={() => setShowMenu(!showMenu)}
                                            className="h-full px-4 bg-white border border-gray-200 text-charcoal rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center"
                                        >
                                            <MoreHorizontal size={20} />
                                        </button>

                                        {showMenu && (
                                            <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-20">
                                                <button onClick={handleAddCloseFriend} className="w-full px-4 py-3 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700">
                                                    <Star size={16} /> เพิ่มเพื่อนสนิท
                                                </button>
                                                <button onClick={handleUnfriend} className="w-full px-4 py-3 text-left text-sm hover:bg-red-50 flex items-center gap-2 text-red-500">
                                                    <UserMinus size={16} /> ลบเพื่อน
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>

                    {/* Portfolio Grid (Right Content) */}
                    <div className="flex-1 w-full">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-4">
                                <h2 className="text-3xl font-serif text-charcoal">พอร์ตโฟลิโอ</h2>
                                {/* Upload Button - Only visible for own profile */}
                                {isOwnProfile && (
                                    <button
                                        onClick={() => fileInputRef.current?.click()}
                                        className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 text-charcoal flex items-center justify-center transition-colors"
                                        title="อัพผลงานชิ้นใหม่"
                                    >
                                        <UserPlus size={20} className="rotate-45" />
                                    </button>
                                )}
                            </div>

                            <div className="flex gap-2 bg-gray-100 p-1 rounded-full">
                                <button
                                    onClick={() => setActiveTab('all')}
                                    className={`px-4 py-2 rounded-full text-sm transition-all ${activeTab === 'all' ? 'bg-white text-charcoal shadow-sm font-medium' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    ทั้งหมด
                                </button>
                                <button
                                    onClick={() => setActiveTab('sketches')}
                                    className={`px-4 py-2 rounded-full text-sm transition-all ${activeTab === 'sketches' ? 'bg-white text-charcoal shadow-sm font-medium' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    ภาพร่าง
                                </button>
                            </div>
                        </div>

                        {activeTab === 'all' ? (
                            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                                {artist.artworks.map((art, i) => (
                                    <ArtworkCard
                                        key={art.id}
                                        artwork={art}
                                        index={i}
                                        isOwnProfile={isOwnProfile}
                                        onClick={() => setSelectedArtwork(art)}
                                        onTogglePrivacy={handleTogglePrivacy}
                                        onDelete={handleDelete}
                                    />
                                ))}
                            </div>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="w-full h-[400px] border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center text-center p-8 bg-gray-50/50 hover:bg-gray-50 transition-colors"
                            >
                                <div className="w-20 h-20 bg-white rounded-full shadow-lg flex items-center justify-center mb-6">
                                    <Palette size={40} className="text-purple-500" />
                                </div>
                                <h3 className="text-2xl font-serif font-bold text-charcoal mb-2">พื้นที่วาดเขียนส่วนตัว</h3>
                                <p className="text-gray-500 max-w-md mb-8">
                                    เข้าสู่สตูดิโอดิจิทัลของคุณ เพื่อร่างไอเดีย สร้างสรรค์ผลงานใหม่ หรือทดลองเทคนิคต่างๆ บนกระดานวาดเขียนขนาดเต็มหน้าจอ
                                </p>
                                <button
                                    onClick={() => router.push('/studio')}
                                    className="px-8 py-3 bg-charcoal text-white rounded-xl font-medium shadow-lg hover:scale-105 transition-transform flex items-center gap-2"
                                >
                                    <Edit size={18} /> เข้าสู่หน้ากระดาษวาดรูป
                                </button>
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>

            {/* Floating Action Button */}
            <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="fixed bottom-28 right-8 w-16 h-16 bg-gradient-to-tr from-pink-500 to-purple-600 rounded-full shadow-2xl flex items-center justify-center text-white z-40 hover:shadow-pink-500/50 transition-shadow"
                onClick={() => router.push("/matching")}
            >
                <Palette size={28} />
            </motion.button>

            {/* Artwork Viewer Modal */}
            {selectedArtwork && artist && (
                <ArtworkModal
                    artwork={selectedArtwork}
                    artist={artist}
                    isOpen={!!selectedArtwork}
                    onClose={() => setSelectedArtwork(null)}
                    isOwnProfile={isOwnProfile}
                    onTogglePrivacy={handleTogglePrivacy}
                    onDelete={handleDelete}
                />
            )}

            {/* Upload Modal */}
            {uploadingFile && uploadPreview && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white p-6 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden"
                    >
                        <h2 className="text-2xl font-serif font-bold mb-4">โพสต์ผลงานใหม่</h2>

                        <div className="flex flex-col gap-4">
                            <div className="w-full aspect-video bg-gray-100 rounded-xl overflow-hidden border border-gray-200">
                                <img src={uploadPreview} alt="Preview" className="w-full h-full object-contain" />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">ชื่อผลงาน</label>
                                <input
                                    type="text"
                                    value={newTitle}
                                    onChange={(e) => setNewTitle(e.target.value)}
                                    placeholder="ใส่ชื่อผลงาน..."
                                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-400"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">คำบรรยาย</label>
                                <textarea
                                    value={newDesc}
                                    onChange={(e) => setNewDesc(e.target.value)}
                                    placeholder="เล่าเรื่องราวเกี่ยวกับผลงานนี้..."
                                    rows={3}
                                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-400 resize-none"
                                />
                            </div>

                            <div className="flex gap-3 mt-2">
                                <button
                                    onClick={handleCloseUpload}
                                    className="flex-1 py-3 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl font-bold transition-colors"
                                >
                                    ยกเลิก
                                </button>
                                <button
                                    onClick={handleConfirmUpload}
                                    className="flex-1 py-3 text-white bg-charcoal hover:bg-black rounded-xl font-bold transition-colors"
                                >
                                    โพสต์
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </main>
    );
}
