"use client";

import dynamic from 'next/dynamic';
import { motion } from "framer-motion";
import Link from "next/link";
import ExhibitionSwiper from "@/components/ExhibitionSwiper";
import MasonryGallery from "@/components/MasonryGallery";
import { ArrowRight, Palette } from "lucide-react";

// Dynamically import Canvas to avoid SSR issues with Konva
const CoCreateCanvas = dynamic(() => import("@/components/CoCreateCanvas"), {
  ssr: false,
  loading: () => <div className="h-[500px] w-full bg-gray-100 animate-pulse rounded-xl" />
});


export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-rose-200">

      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 px-6 py-4 glass flex justify-between items-center">
        <div className="text-2xl font-serif font-bold italic tracking-tighter text-charcoal">
          Nuance.
        </div>
        <Link href="/login">
          <button className="px-6 py-2 rounded-full bg-charcoal text-white text-sm font-medium hover:bg-black transition-colors shadow-lg">
            เชื่อมต่อพอร์ตโฟลิโอ
          </button>
        </Link>
      </nav>

      {/* Hero Section */}
      <section className="relative h-screen flex flex-col items-center justify-center text-center px-4 overflow-hidden">
        {/* Watercolor Blobs Background */}
        <div className="absolute inset-0 pointer-events-none opacity-40">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl animate-blob" />
          <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-yellow-200 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000" />
          <div className="absolute bottom-1/4 right-1/2 w-96 h-96 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000" />
        </div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="text-6xl md:text-8xl font-serif font-medium text-charcoal z-10"
        >
          เชื่อมต่อผ่าน <br /> <span className="italic text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">จิตวิญญาณ & ศิลปะ</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 1 }}
          className="mt-6 text-xl text-gray-600 max-w-xl z-10 font-medium tracking-wide"
        >
          แพลตฟอร์มสำหรับศิลปิน ที่ฝีแปรงของคุณจะส่งเสียงดังกว่าคำบรรยาย
        </motion.p>
      </section>

      {/* The Exhibition (Swiper) */}
      <section className="py-20 px-4 max-w-6xl mx-auto">
        <div className="mb-12 text-center">
          <h2 className="text-4xl font-serif text-charcoal">นิทรรศการ</h2>
          <p className="text-gray-500 mt-2">ค้นพบแรงบันดาลใจผ่านผลงานชิ้นเอก</p>
        </div>
        <ExhibitionSwiper />
      </section>

      {/* Artist Profiles (Masonry) */}
      <section className="py-20 bg-white/50 relative">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-4xl font-serif text-charcoal">งานศิลปของผู้ใช้</h2>
              <p className="text-gray-500 mt-2">ภัณฑารักษ์, จิตรกร, และนักสร้างฝันดิจิทัล</p>
            </div>
            <Link href="/explore">
              <button className="flex items-center gap-2 text-charcoal hover:gap-4 transition-all">
                ดูทั้งหมด <ArrowRight size={20} />
              </button>
            </Link>
          </div>
          <MasonryGallery />
        </div>
      </section>

      {/* Co-Create Space */}
      <section className="py-20 px-4 max-w-5xl mx-auto text-center">
        <div className="mb-8">
          <h2 className="text-4xl font-serif text-charcoal flex justify-center items-center gap-3">
            <Palette className="text-purple-500" /> พื้นที่สร้างสรรค์ร่วมกัน
          </h2>
          <p className="text-gray-500 mt-2">สเก็ตช์ไอเดียด้วยกันแบบเรียลไทม์ ไม่ต้องใช้คำพูด</p>
        </div>
        <CoCreateCanvas />
      </section>


      {/* Footer */}
      <footer className="py-12 bg-charcoal text-white text-center">
        <p className="font-serif italic text-2xl">Nuance.</p>
        <p className="text-sm text-gray-400 mt-4">© 2024 Nuance Platform. สร้างสรรค์ด้วย Next.js และ Glassmorphism</p>
      </footer>
    </main>
  );
}
