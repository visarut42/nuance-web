"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ALL_ARTWORKS } from "@/lib/data";

export default function MasonryGallery() {
    const displayArtworks = ALL_ARTWORKS.slice(0, 50); // Show first 50 pieces

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 p-4">
            {displayArtworks.map((art, i) => (
                <Link href={`/profile/${art.artistId}`} key={art.id}>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.02 }}
                        className="group relative aspect-square rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer"
                    >
                        <img
                            src={art.src}
                            alt={art.title}
                            className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700 bg-gray-200"
                            loading="lazy"
                        />
                        {/* Gradient Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                        {/* Caption */}
                        <div className="absolute bottom-0 left-0 w-full p-4 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                            <h3 className="text-white font-serif text-lg leading-tight">{art.title}</h3>
                            <p className="text-gray-300 text-xs mt-1">{art.desc}</p>
                        </div>
                    </motion.div>
                </Link>
            ))}
        </div>
    );
}
