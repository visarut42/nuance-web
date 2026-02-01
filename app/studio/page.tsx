"use client";

import dynamic from 'next/dynamic';

const StudioCanvas = dynamic(() => import("@/components/StudioCanvas"), {
    ssr: false,
    loading: () => (
        <div className="h-screen w-screen flex items-center justify-center bg-[#FDFBF7]">
            <div className="flex flex-col items-center gap-4">
                <div className="w-16 h-16 border-4 border-gray-200 border-t-charcoal rounded-full animate-spin" />
                <p className="font-serif text-charcoal animate-pulse">Entering Studio...</p>
            </div>
        </div>
    )
});

export default function StudioPage() {
    return <StudioCanvas />;
}
