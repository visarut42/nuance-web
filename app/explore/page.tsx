"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import MasonryGallery from "@/components/MasonryGallery";

export default function ExplorePage() {
    return (
        <main className="min-h-screen bg-background text-foreground selection:bg-rose-200">
            {/* Navigation */}
            <nav className="fixed top-0 w-full z-50 px-6 py-4 glass flex justify-between items-center">
                <Link href="/" className="flex items-center gap-2 text-charcoal hover:gap-3 transition-all">
                    <ArrowLeft size={20} />
                    <span className="font-medium">กลับสู่หน้าหลัก</span>
                </Link>
                <div className="text-2xl font-serif font-bold italic tracking-tighter text-charcoal">
                    Nuance.
                </div>
                {/* Placeholder to balance the flex layout */}
                <div className="w-24"></div>
            </nav>

            {/* Header */}
            <section className="pt-32 pb-12 px-4 text-center">
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-5xl font-serif text-charcoal mb-4"
                >
                    แกลเลอรีผลงาน
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="text-gray-500 max-w-2xl mx-auto"
                >
                    สำรวจงานศิลปะที่หลากหลายจากศิลปินทั่วทุกมุมโลก แรงบันดาลใจไม่มีที่สิ้นสุด
                </motion.p>
            </section>

            {/* Gallery Grid */}
            <section className="px-4 pb-20 max-w-[1600px] mx-auto">
                <MasonryGallery />
            </section>

            {/* Footer */}
            <footer className="py-12 bg-charcoal text-white text-center">
                <p className="font-serif italic text-2xl">Nuance.</p>
                <p className="text-sm text-gray-400 mt-4">© 2024 Nuance Platform. สร้างสรรค์ด้วย Next.js และ Glassmorphism</p>
            </footer>
        </main>
    );
}
