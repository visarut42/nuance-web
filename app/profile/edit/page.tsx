"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Camera, Save, MapPin, Briefcase, Tag, Clock, Smile, CheckCircle, Sparkles, Trash2 } from "lucide-react";
import ImageCropper from "@/components/ImageCropper";
import { MOCK_USERS, User } from "@/lib/data";
import { supabase } from "@/lib/supabaseClient";

export default function EditProfilePage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);
    const [profile, setProfile] = useState<User | null>(null);
    const [newAvatar, setNewAvatar] = useState<string | null>(null);
    const [showCropper, setShowCropper] = useState(false);
    const [selectedFile, setSelectedFile] = useState<string | null>(null);

    // Form Stats
    const [name, setName] = useState("");
    const [role, setRole] = useState("");
    const [location, setLocation] = useState("");
    const [bio, setBio] = useState("");
    const [availability, setAvailability] = useState("available");
    const [newTag, setNewTag] = useState("");

    useEffect(() => {
        // Load Profile
        const stored = localStorage.getItem("my_profile");
        if (stored) {
            const p = JSON.parse(stored);
            setProfile(p);
            setName(p.name);
            setRole(p.role);
            setLocation(p.location);
            setBio(p.bio);
            setAvailability(p.availability || "available");
        } else {
            // Default to first mock user if no local storage
            const p = MOCK_USERS[0];
            setProfile(p);
            setName(p.name);
            setRole(p.role);
            setLocation(p.location);
            setBio(p.bio);
            setAvailability(p.availability || "available");
        }
        setIsLoading(false);
    }, []);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onload = () => {
                setSelectedFile(reader.result as string);
                setShowCropper(true);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleCropComplete = (blob: Blob) => {
        const url = URL.createObjectURL(blob);
        setNewAvatar(url);
        setShowCropper(false);
        // In a real app, you would upload this blob to a server here.
        // For this demo, we'll convert blob to base64 to store in localStorage
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onloadend = () => {
            const base64data = reader.result;
            // Update the profile state with the base64 string
            // This is handled in handleSave
            setNewAvatar(base64data as string);
        };
    };

    const handleSave = () => {
        if (!profile) return;

        const updatedProfile = {
            ...profile,
            name,
            role,
            location,
            bio,
            availability,
            avatar: newAvatar || profile.avatar,
        };

        localStorage.setItem("my_profile", JSON.stringify(updatedProfile));
        router.push("/profile/me");
    };

    const handleDeleteAccount = async () => {
        if (confirm("คุณแน่ใจหรือไม่ที่จะลบบัญชีผู้ใช้? การกระทำนี้ไม่สามารถย้อนกลับได้")) {
            localStorage.removeItem("my_profile");
            await supabase.auth.signOut();
            router.push("/");
        }
    };

    const handleAddTag = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && newTag.trim() && profile) {
            e.preventDefault();
            // In a real app we'd update state properly, here we just edit the profile object in state
            // But we should update the profile state to reflected changes immediately.
            setProfile({
                ...profile,
                tags: [...profile.tags, newTag.trim()]
            });
            setNewTag("");
        }
    };

    const removeTag = (tagToRemove: string) => {
        if (profile) {
            setProfile({
                ...profile,
                tags: profile.tags.filter(t => t !== tagToRemove)
            });
        }
    }

    if (isLoading || !profile) return <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center">Loading...</div>;

    const availabilityOptions = [
        { id: "available", label: "พร้อมรับงาน", icon: CheckCircle, color: "text-green-600 bg-green-50 border-green-200" },
        { id: "looking", label: "หาคนคอลแลบ", icon: Sparkles, color: "text-blue-600 bg-blue-50 border-blue-200" },
        { id: "busy", label: "คิวเต็ม", icon: Clock, color: "text-orange-600 bg-orange-50 border-orange-200" },
    ];

    return (
        <div className="min-h-screen bg-[#FDFBF7] text-charcoal pb-20">
            {/* Header */}
            <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4 flex items-center justify-between">
                <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                    <ArrowLeft />
                </button>
                <h1 className="font-serif font-bold text-xl">แก้ไขโปรไฟล์</h1>
                <button onClick={handleSave} className="text-purple-600 font-bold text-sm hover:underline">
                    บันทึก
                </button>
            </header>

            <main className="max-w-xl mx-auto px-6 py-8">
                {/* Avatar */}
                <div className="flex flex-col items-center mb-10">
                    <div className="relative group cursor-pointer">
                        <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg bg-gray-200">
                            <img src={newAvatar || profile.avatar} className="w-full h-full object-cover" alt="Profile" />
                        </div>
                        <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-full cursor-pointer">
                            <Camera className="text-white" size={32} />
                            <input type="file" className="hidden" accept="image/*" onChange={handleFileSelect} />
                        </label>
                    </div>
                    <p className="text-xs text-gray-400 mt-2">แตะเพื่อเปลี่ยนรูปโปรไฟล์</p>
                </div>

                <div className="space-y-6">
                    {/* Availability */}
                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                        <label className="text-sm font-bold text-gray-700 mb-3 block">สถานะของคุณ</label>
                        <div className="grid grid-cols-3 gap-2">
                            {availabilityOptions.map((opt) => {
                                const Icon = opt.icon;
                                const isSelected = availability === opt.id;
                                return (
                                    <button
                                        key={opt.id}
                                        onClick={() => setAvailability(opt.id)}
                                        className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${isSelected ? opt.color + " ring-2 ring-offset-1 ring-purple-100" : "bg-gray-50 border-transparent text-gray-400 grayscale"}`}
                                    >
                                        <Icon size={20} className="mb-1" />
                                        <span className="text-[10px] font-bold">{opt.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Basic Info */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                        <div>
                            <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-1">
                                <Smile size={16} className="text-purple-500" /> ชื่อ
                            </label>
                            <input
                                type="text"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-purple-300 font-serif"
                            />
                        </div>

                        <div>
                            <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-1">
                                <Briefcase size={16} className="text-blue-500" /> บทบาท / อาชีพ
                            </label>
                            <input
                                type="text"
                                value={role}
                                onChange={e => setRole(e.target.value)}
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-300"
                                placeholder="Visual Artist, Illustrator..."
                            />
                        </div>

                        <div>
                            <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-1">
                                <MapPin size={16} className="text-red-500" /> สถานที่
                            </label>
                            <input
                                type="text"
                                value={location}
                                onChange={e => setLocation(e.target.value)}
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-red-300"
                            />
                        </div>
                    </div>

                    {/* Bio */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <label className="text-sm font-bold text-gray-700 mb-2 block">เกี่ยวกับฉัน</label>
                        <textarea
                            value={bio}
                            onChange={e => setBio(e.target.value)}
                            rows={4}
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-purple-300 resize-none text-sm leading-relaxed"
                        />
                    </div>

                    {/* Tags */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-3">
                            <Tag size={16} className="text-orange-500" /> แฮชแท็ก (Tags)
                        </label>
                        <div className="flex flex-wrap gap-2 mb-3">
                            {profile.tags.map(tag => (
                                <span key={tag} className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 rounded-full text-xs text-gray-600">
                                    #{tag}
                                    <button onClick={() => removeTag(tag)} className="hover:text-red-500">&times;</button>
                                </span>
                            ))}
                        </div>
                        <input
                            type="text"
                            value={newTag}
                            onChange={e => setNewTag(e.target.value)}
                            onKeyDown={handleAddTag}
                            placeholder="พิมพ์แล้วกด Enter..."
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-orange-300 text-sm"
                        />
                    </div>
                </div>

                <div className="mt-8">
                    <button
                        onClick={handleSave}
                        className="w-full py-4 bg-charcoal text-white font-bold rounded-2xl shadow-lg hover:scale-[1.02] transition-transform flex items-center justify-center gap-2"
                    >
                        <Save size={20} /> บันทึกการเปลี่ยนแปลง
                    </button>

                    <button
                        onClick={handleDeleteAccount}
                        className="w-full mt-4 py-4 bg-red-50 text-red-600 font-bold rounded-2xl border border-red-100 hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
                    >
                        <Trash2 size={20} /> ลบบัญชีผู้ใช้
                    </button>
                </div>
            </main>

            {/* Image Cropper Modal */}
            {showCropper && selectedFile && (
                <ImageCropper
                    imageSrc={selectedFile}
                    onCropComplete={handleCropComplete}
                    onCancel={() => setShowCropper(false)}
                />
            )}
        </div>
    );
}
