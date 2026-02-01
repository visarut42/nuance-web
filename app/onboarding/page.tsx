"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef } from "react";
import { ArrowLeft, ArrowRight, Upload, Palette, User, Check, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import ImageCropper from "@/components/ImageCropper";

export default function OnboardingPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const avatarInputRef = useRef<HTMLInputElement>(null);
    const [cropperSrc, setCropperSrc] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        fullName: "",
        alias: "",
        bio: "",
        tags: "",
        file: null as File | null,
        avatar: null as File | null
    });

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFormData({ ...formData, file: e.target.files[0] });
        }
    };

    const handleAvatarSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onload = () => {
                setCropperSrc(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
        // Reset input so same file can be selected again
        e.target.value = '';
    };

    const handleCropComplete = (croppedBlob: Blob) => {
        const file = new File([croppedBlob], "avatar.png", { type: "image/png" });
        setFormData({ ...formData, avatar: file });
        setCropperSrc(null);
    };

    const resizeAndCompressImage = (file: File): Promise<string> => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (event) => {
                const img = new Image();
                img.src = event.target?.result as string;
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const MAX_WIDTH = 800;
                    const MAX_HEIGHT = 800;
                    let width = img.width;
                    let height = img.height;

                    if (width > height) {
                        if (width > MAX_WIDTH) {
                            height *= MAX_WIDTH / width;
                            width = MAX_WIDTH;
                        }
                    } else {
                        if (height > MAX_HEIGHT) {
                            width *= MAX_HEIGHT / height;
                            height = MAX_HEIGHT;
                        }
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx?.drawImage(img, 0, 0, width, height);

                    // Compress to JPEG with 0.7 quality
                    const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
                    resolve(dataUrl);
                };
            };
        });
    };

    const handleNext = async () => {
        if (step < 3) {
            setStep(step + 1);
        } else {
            // Finish & Save
            const avatarBase64 = formData.avatar ? await resizeAndCompressImage(formData.avatar) : "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&q=80";
            const artworkBase64 = formData.file ? await resizeAndCompressImage(formData.file) : "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=1600&h=400&fit=crop";

            const newUser = {
                id: "me",
                name: formData.fullName || "ศิลปิน",
                role: formData.tags.split(',')[0] || "ศิลปิน",
                location: "กรุงเทพฯ, ไทย",
                bio: formData.bio || "ไม่มีคำบรรยาย",
                avatar: avatarBase64,
                stats: { works: 1, followers: "0", following: 0 },
                tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
                artworks: [
                    {
                        id: "art-1",
                        title: "ผลงานชิ้นแรก",
                        desc: "จุดเริ่มต้นของการเดินทาง",
                        src: artworkBase64,
                        artistId: "me"
                    }
                ]
            };

            try {
                localStorage.setItem("my_profile", JSON.stringify(newUser));
                router.push("/profile/me");
            } catch (e) {
                console.error("Storage failed", e);
                alert("พื้นที่จัดเก็บไม่เพียงพอสำหรับรูปภาพขนาดใหญ่ กรุณาลองใหม่อีกครั้ง");
            }
        }
    };

    const updateForm = (key: string, value: any) => {
        setFormData({ ...formData, [key]: value });
    };

    return (
        <div className="min-h-screen bg-charcoal text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
            {cropperSrc && (
                <ImageCropper
                    imageSrc={cropperSrc}
                    onCropComplete={handleCropComplete}
                    onCancel={() => setCropperSrc(null)}
                />
            )}

            {/* Background Aesthetics */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-[-10%] right-[-10%] w-[50vw] h-[50vw] bg-purple-900/40 rounded-full blur-[100px]" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-blue-900/40 rounded-full blur-[100px]" />
            </div>

            <div className="w-full max-w-2xl bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 relative z-10">
                {/* Progress Bar */}
                <div className="flex justify-between items-center mb-12 px-4">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-serif text-lg transition-all duration-500
                           ${step >= i ? "bg-white text-charcoal shadow-[0_0_20px_rgba(255,255,255,0.3)]" : "bg-white/10 text-gray-400"}`}>
                                {step > i ? <Check size={20} /> : i}
                            </div>
                            {i < 3 && <div className={`w-20 md:w-32 h-1 mx-2 rounded-full transition-all duration-500 ${step > i ? "bg-white" : "bg-white/10"}`} />}
                        </div>
                    ))}
                </div>

                <AnimatePresence mode="wait">
                    {step === 1 && (
                        <motion.div
                            key="step1"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-6"
                        >
                            <div className="text-center mb-8">
                                <h2 className="text-3xl font-serif">คุณคือศิลปินท่านใด?</h2>
                                <p className="text-gray-400">นิยามตัวตนของคุณในสตูดิโอแห่ง Nuance</p>
                            </div>

                            {/* Avatar Upload */}
                            <div className="flex flex-col items-center mb-8">
                                <input
                                    type="file"
                                    ref={avatarInputRef}
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handleAvatarSelect}
                                />
                                <div
                                    onClick={() => avatarInputRef.current?.click()}
                                    className="w-32 h-32 rounded-full border-2 border-dashed border-white/30 hover:border-white transition-colors cursor-pointer flex items-center justify-center overflow-hidden relative group bg-white/5"
                                >
                                    {formData.avatar ? (
                                        <div className="relative w-full h-full">
                                            <img
                                                src={URL.createObjectURL(formData.avatar)}
                                                alt="Avatar Preview"
                                                className="w-full h-full object-cover"
                                            />
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <Upload size={24} className="text-white" />
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-gray-400 flex flex-col items-center group-hover:text-white transition-colors">
                                            <User size={32} />
                                            <span className="text-[10px] mt-1 uppercase tracking-widest">รูปโปรไฟล์</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs uppercase tracking-widest text-gray-500 mb-2">ชื่อจริง</label>
                                <input
                                    value={formData.fullName}
                                    onChange={(e) => updateForm("fullName", e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-lg focus:outline-none focus:bg-white/10 transition-colors"
                                    placeholder="เช่น ถวัลย์ ดัชนี"
                                />
                            </div>

                            <div>
                                <label className="block text-xs uppercase tracking-widest text-gray-500 mb-2">นามปากกา (ไม่บังคับ)</label>
                                <input
                                    value={formData.alias}
                                    onChange={(e) => updateForm("alias", e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-lg focus:outline-none focus:bg-white/10 transition-colors"
                                    placeholder="เช่น แวนโก๊ะเมืองไทย"
                                />
                                <p className="text-xs text-gray-600 mt-2">นี่คือชื่อที่จะปรากฏในแกลเลอรี</p>
                            </div>
                        </motion.div>
                    )}

                    {step === 2 && (
                        <motion.div
                            key="step2"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-6"
                        >
                            <div className="text-center mb-8">
                                <h2 className="text-3xl font-serif">คำประกาศแห่งจิตวิญญาณ</h2>
                                <p className="text-gray-400">บอกเล่าแรงบันดาลใจในการสร้างสรรค์ของคุณ</p>
                            </div>

                            <div>
                                <label className="block text-xs uppercase tracking-widest text-gray-500 mb-2">ประวัติสังเขป / แนวคิดทางศิลปะ</label>
                                <textarea
                                    value={formData.bio}
                                    onChange={(e) => updateForm("bio", e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-lg focus:outline-none focus:bg-white/10 transition-colors min-h-[150px]"
                                    placeholder="อธิบายความเป็นตัวตนของคุณ"
                                />
                            </div>

                            <div>
                                <label className="block text-xs uppercase tracking-widest text-gray-500 mb-2">สไตล์งาน</label>
                                <div className="flex flex-wrap gap-2 mb-3">
                                    {["อิมเพรสชันนิสม์", "ดิจิทัลอาร์ต", "เซอร์เรียลลิสม์", "นามธรรม", "การถ่ายภาพ"].map(tag => (
                                        <button key={tag} onClick={() => updateForm("tags", tag)} className="px-3 py-1 rounded-full bg-white/5 hover:bg-white/20 text-xs border border-white/10 transition-colors">
                                            {tag}
                                        </button>
                                    ))}
                                </div>
                                <input
                                    value={formData.tags}
                                    onChange={(e) => updateForm("tags", e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-sm focus:outline-none focus:bg-white/10 transition-colors"
                                    placeholder="เพิ่มแท็กของคุณ (คั่นด้วยจุลภาค)..."
                                />
                            </div>
                        </motion.div>
                    )}

                    {step === 3 && (
                        <motion.div
                            key="step3"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-6 text-center"
                        >
                            <div className="mb-8">
                                <h2 className="text-3xl font-serif">ผลงานชิ้นเอกแรกของคุณ</h2>
                                <p className="text-gray-400">อัปโหลดหนึ่งผลงานเพื่อเริ่มนิทรรศการของคุณ</p>
                            </div>

                            <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                accept="image/png, image/jpeg, image/webp"
                                onChange={handleFileSelect}
                            />
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className="border-2 border-dashed border-white/20 rounded-3xl p-12 hover:bg-white/5 transition-colors cursor-pointer flex flex-col items-center justify-center gap-4 group relative overflow-hidden"
                            >
                                {formData.file ? (
                                    <>
                                        <div className="w-full h-full absolute inset-0 bg-black/50 z-0" />
                                        <img src={URL.createObjectURL(formData.file)} alt="Preview" className="absolute inset-0 w-full h-full object-cover opacity-50 z-0" />
                                        <div className="relative z-10 flex flex-col items-center">
                                            <div className="w-16 h-16 rounded-full bg-green-500/20 text-green-500 flex items-center justify-center mb-2">
                                                <Check size={32} />
                                            </div>
                                            <p className="text-white font-medium">{formData.file.name}</p>
                                            <p className="text-xs text-gray-400">คลิกเพื่อเปลี่ยนรูป</p>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                                            <Upload className="text-gray-300" />
                                        </div>
                                        <p className="text-gray-400">ลากและวางผลงานที่นี่ หรือ <span className="text-white underline">เลือกไฟล์</span></p>
                                        <p className="text-xs text-gray-600">รองรับ JPG, PNG, WEBP (สูงสุด 20MB)</p>
                                    </>
                                )}
                            </div>

                            <div className="flex justify-center gap-4 text-sm text-gray-500">
                                <span className="flex items-center gap-1"><Sparkles size={14} /> ความละเอียดสูง</span>
                                <span className="flex items-center gap-1"><Palette size={14} /> สีสมจริง</span>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="mt-12 flex justify-between">
                    {step > 1 ? (
                        <button
                            onClick={() => setStep(step - 1)}
                            className="px-6 py-3 text-gray-400 hover:text-white transition-colors"
                        >
                            ย้อนกลับ
                        </button>
                    ) : <div />}

                    <button
                        onClick={handleNext}
                        className="bg-white text-charcoal px-8 py-3 rounded-full font-bold hover:bg-gray-200 transition-colors flex items-center gap-2"
                    >
                        {step === 3 ? "เสร็จสิ้น" : "ไปต่อ"} <ArrowRight size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
}
