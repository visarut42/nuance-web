"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Phone as PhoneIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { signIn } from "next-auth/react";

import { supabase } from '@/lib/supabaseClient';

export default function LoginPage() {
    const [isLoading, setIsLoading] = useState<string | null>(null);
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [isPhoneLogin, setIsPhoneLogin] = useState(false);
    const [phoneNumber, setPhoneNumber] = useState("");
    const [otp, setOtp] = useState("");
    const [showOtpInput, setShowOtpInput] = useState(false);

    const handleGoogleLogin = async () => {
        setIsLoading('google');
        const { data, error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: window.location.origin + '/auth/callback'
            }
        });

        if (error) {
            console.error("Login Error:", error.message);
            setIsLoading(null);
        }
    };

    const handleFacebookLogin = async () => {
        setIsLoading('facebook');
        const { data, error } = await supabase.auth.signInWithOAuth({
            provider: 'facebook',
            options: {
                redirectTo: window.location.origin + '/auth/callback'
            }
        });

        if (error) {
            console.error("Login Error:", error.message);
            setIsLoading(null);
        }
    };

    const handleDiscordLogin = async () => {
        setIsLoading('discord');
        const { data, error } = await supabase.auth.signInWithOAuth({
            provider: 'discord',
            options: {
                redirectTo: window.location.origin + '/auth/callback'
            }
        });

        if (error) {
            console.error("Login Error:", error.message);
            setIsLoading(null);
        }
    };

    const handlePhoneLogin = async () => {
        setIsLoading('phone');
        const { error } = await supabase.auth.signInWithOtp({
            phone: phoneNumber,
        });

        if (error) {
            alert(error.message);
            setIsLoading(null);
        } else {
            setShowOtpInput(true);
            setIsLoading(null);
        }
    };

    const handleVerifyOtp = async () => {
        setIsLoading('verify');
        const { data, error } = await supabase.auth.verifyOtp({
            phone: phoneNumber,
            token: otp,
            type: 'sms',
        });

        if (error) {
            alert(error.message);
            setIsLoading(null);
        } else {
            // Redirect manually if needed, or rely on auth state
            window.location.href = "/profile/me";
        }
    };



    const handleRegister = async () => {
        if (password !== confirmPassword) {
            alert("รหัสผ่านไม่ตรงกัน"); // Passwords do not match
            return;
        }
        setIsLoading('register');
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                emailRedirectTo: window.location.origin + '/auth/callback'
            }
        });

        if (error) {
            alert(error.message);
            setIsLoading(null);
        } else {
            // Check if session exists (auto-confirm enabled)
            if (data.session) {
                window.location.href = "/onboarding";
            } else {
                alert("สมัครสมาชิกสำเร็จ! โปรดตรวจสอบอีเมลของคุณ");
                setIsLoading(null);
            }
        }
    };

    const handleLogin = async (provider: string) => {
        if (provider === 'google') {
            await handleGoogleLogin();
            return;
        }
        if (provider === 'facebook') {
            await handleFacebookLogin();
            return;
        }
        if (provider === 'discord') {
            await handleDiscordLogin();
            return;
        }


        setIsLoading(provider);
        try {
            if (provider === 'credentials') {
                if (!isLogin) {
                    await handleRegister();
                } else {
                    const { error } = await supabase.auth.signInWithPassword({
                        email,
                        password
                    });
                    if (error) throw error;
                    // If successful, supabase auth state change will handle redirect or we can force it
                    // For this demo, let's assume we might need to manually route if using strictly on client
                    // But typically onAuthStateChange in a context handles this.
                    // For now, let's just fall through or rely on the Supabase listener if it exists, 
                    // or just redirect manually for UX speed.
                    window.location.href = "/onboarding";
                }
            }
        } catch (error: any) {
            console.error("Login failed", error);
            alert(error.message || "การเข้าสู่ระบบล้มเหลว");
            setIsLoading(null);
        }
    };

    return (
        <div className="min-h-screen relative flex items-center justify-center overflow-hidden bg-charcoal">
            {/* Enhanced Animated Background */}
            <div className="absolute inset-0 pointer-events-none">
                {/* Deep artistic gradients */}
                <div className="absolute top-[-20%] left-[-20%] w-[80vw] h-[80vw] bg-purple-900/30 rounded-full blur-[120px] animate-blob mix-blend-screen" />
                <div className="absolute bottom-[-20%] right-[-20%] w-[80vw] h-[80vw] bg-orange-900/30 rounded-full blur-[120px] animate-blob animation-delay-2000 mix-blend-screen" />
                <div className="absolute top-[40%] left-[50%] transform -translate-x-1/2 w-[60vw] h-[60vw] bg-pink-900/20 rounded-full blur-[100px] animate-blob animation-delay-4000 mix-blend-screen" />

                {/* Texture Overlay */}
                <div className="absolute inset-0 opacity-20" style={{ backgroundImage: `url("https://www.transparenttextures.com/patterns/stardust.png")` }} />
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="w-full max-w-md p-8 glass-dark rounded-3xl border border-white/10 shadow-2xl z-10 mx-4 backdrop-blur-xl"
            >
                <div className="mb-10 text-center text-white">
                    <Link href="/" className="inline-flex items-center text-xs text-gray-400 hover:text-white mb-8 transition-colors uppercase tracking-widest">
                        <ArrowLeft size={14} className="mr-2" /> กลับสู่แกลเลอรี
                    </Link>
                    <h1 className="text-5xl font-serif font-medium mb-3 bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">Nuance.</h1>
                    <p className="text-gray-400 font-light">เข้าสู่สตูดิโอแห่งศิลปะ</p>
                </div>

                <div className="flex gap-4 mb-6 border-b border-white/10 pb-4">
                    <button
                        onClick={() => setIsLogin(true)}
                        className={`flex-1 text-center font-medium pb-2 transition-colors ${isLogin ? 'text-white border-b-2 border-white' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                        เข้าสู่ระบบ
                    </button>
                    <button
                        onClick={() => setIsLogin(false)}
                        className={`flex-1 text-center font-medium pb-2 transition-colors ${!isLogin ? 'text-white border-b-2 border-white' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                        ลงทะเบียน
                    </button>
                </div>

                <div className="space-y-4 mb-8">
                    {isPhoneLogin ? (
                        // Phone Login Form
                        <>
                            {!showOtpInput ? (
                                <div className="space-y-2">
                                    <label className="text-xs text-gray-400 uppercase tracking-widest pl-1">เบอร์โทรศัพท์ (พร้อมรหัสประเทศ)</label>
                                    <input
                                        type="tel"
                                        value={phoneNumber}
                                        onChange={(e) => setPhoneNumber(e.target.value)}
                                        className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-white/30 transition-colors"
                                        placeholder="+66 81 234 5678"
                                    />
                                    <button
                                        onClick={handlePhoneLogin}
                                        disabled={isLoading === 'phone'}
                                        className="w-full bg-white text-charcoal font-bold py-4 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50 mt-4"
                                    >
                                        {isLoading === 'phone' ? 'กำลังส่งรหัส...' : 'ส่งรหัส OTP'}
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <label className="text-xs text-gray-400 uppercase tracking-widest pl-1">รหัสยืนยัน (OTP)</label>
                                    <input
                                        type="text"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value)}
                                        className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-white/30 transition-colors"
                                        placeholder="123456"
                                    />
                                    <button
                                        onClick={handleVerifyOtp}
                                        disabled={isLoading === 'verify'}
                                        className="w-full bg-white text-charcoal font-bold py-4 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50 mt-4"
                                    >
                                        {isLoading === 'verify' ? 'กำลังตรวจสอบ...' : 'ยืนยัน OTP'}
                                    </button>
                                </div>
                            )}
                            <button
                                onClick={() => { setIsPhoneLogin(false); setShowOtpInput(false); }}
                                className="w-full text-gray-500 text-sm hover:text-white transition-colors"
                            >
                                ยกเลิก / ใช้อีเมล
                            </button>
                        </>
                    ) : (
                        // Email Login Form
                        <>
                            <div className="space-y-2">
                                <label className="text-xs text-gray-400 uppercase tracking-widest pl-1">อีเมล</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-white/30 transition-colors"
                                    placeholder="artist@nuance.com"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs text-gray-400 uppercase tracking-widest pl-1">รหัสผ่าน</label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-white/30 transition-colors"
                                    placeholder="••••••••"
                                />
                            </div>
                            {!isLogin && (
                                <div className="space-y-2">
                                    <label className="text-xs text-gray-400 uppercase tracking-widest pl-1">ยืนยันรหัสผ่าน</label>
                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-white/30 transition-colors"
                                        placeholder="••••••••"
                                    />
                                </div>
                            )}
                            <button
                                onClick={() => handleLogin('credentials')}
                                disabled={isLoading === 'credentials' || isLoading === 'register'}
                                className="w-full bg-white text-charcoal font-bold py-4 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50"
                            >
                                {isLoading === 'credentials' || isLoading === 'register'
                                    ? 'กำลังดำเนินการ...'
                                    : (isLogin ? 'เข้าสู่สตูดิโอ' : 'สร้างบัญชีผู้ใช้')
                                }
                            </button>
                        </>
                    )}
                </div>

                <div className="relative mb-8">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-white/10"></div>
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-[#1a1a1a] px-2 text-gray-500">หรือดำเนินการต่อด้วย</span>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <SocialButtonIcon
                        provider="google"
                        icon="https://www.svgrepo.com/show/475656/google-color.svg"
                        onClick={() => handleLogin('google')}
                        loading={isLoading === 'google'}
                        label="Google"
                    />
                    <SocialButtonIcon
                        provider="facebook"
                        icon="https://www.svgrepo.com/show/475647/facebook-color.svg"
                        onClick={() => handleLogin('facebook')}
                        loading={isLoading === 'facebook'}
                        label="Facebook"
                    />

                    <SocialButtonIcon
                        provider="discord"
                        icon="https://www.svgrepo.com/show/353655/discord-icon.svg"
                        onClick={() => handleLogin('discord')}
                        loading={isLoading === 'discord'}
                        label="Discord"
                    />
                    <button
                        onClick={() => setIsPhoneLogin(true)}
                        className="flex items-center justify-center p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all hover:scale-105 active:scale-95 group relative overflow-hidden"
                        title="ดำเนินการต่อด้วยเบอร์โทรศัพท์"
                    >
                        <PhoneIcon className="w-6 h-6 text-white opacity-70 group-hover:opacity-100 transition-opacity" />
                        <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                </div>

                <div className="mt-10 text-center text-[10px] text-gray-500">
                    เมื่อเข้าสู่ระบบ คุณยืนยันว่าศิลปะของคุณสื่อเสียงแทนใจ<br />
                    อ่าน <a href="#" className="underline hover:text-white">คำแถลงการณ์</a> และ <a href="#" className="underline hover:text-white">คำปฏิญาณความเป็นส่วนตัว</a> ของเรา
                </div>
            </motion.div>
        </div>
    );
}

function SocialButtonIcon({ provider, icon, onClick, loading, label }: { provider: string, icon: string, onClick: () => void, loading: boolean, label: string }) {
    return (
        <button
            onClick={onClick}
            disabled={loading}
            className="flex items-center justify-center p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all hover:scale-105 active:scale-95 group relative overflow-hidden"
            title={`ดำเนินการต่อด้วย ${label}`}
        >
            {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
                <img src={icon} alt={provider} className="w-6 h-6 object-contain opacity-70 group-hover:opacity-100 transition-opacity" />
            )}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>
    )
}
