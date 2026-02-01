"use client";

import { useState, useRef, useEffect } from "react";
import { X, Check, ZoomIn, ZoomOut } from "lucide-react";

interface ImageCropperProps {
    imageSrc: string;
    onCropComplete: (croppedBlob: Blob) => void;
    onCancel: () => void;
}

export default function ImageCropper({ imageSrc, onCropComplete, onCancel }: ImageCropperProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [image, setImage] = useState<HTMLImageElement | null>(null);
    const [scale, setScale] = useState(1);
    const [offset, setOffset] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [startPan, setStartPan] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const img = new Image();
        img.src = imageSrc;
        img.onload = () => {
            setImage(img);
            // Fit image to canvas initially
            if (canvasRef.current) {
                const canvas = canvasRef.current;
                const aspect = img.width / img.height;
                const canvasAspect = canvas.width / canvas.height;
                let initialScale = 1;

                if (aspect > canvasAspect) {
                    initialScale = canvas.height / img.height;
                } else {
                    initialScale = canvas.width / img.width;
                }
                setScale(initialScale);
            }
        };
    }, [imageSrc]);

    useEffect(() => {
        if (!image || !canvasRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // Clear
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw image with transform
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        ctx.save();
        ctx.translate(centerX + offset.x, centerY + offset.y);
        ctx.scale(scale, scale);
        ctx.translate(-image.width / 2, -image.height / 2);
        ctx.drawImage(image, 0, 0);
        ctx.restore();

        // Overlay mask (circular)
        ctx.save();
        ctx.globalCompositeOperation = "destination-in";
        ctx.beginPath();
        ctx.arc(centerX, centerY, 150, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Border for visual help
        ctx.save();
        ctx.strokeStyle = "white";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(centerX, centerY, 150, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

    }, [image, scale, offset]);

    const handleMouseDown = (e: React.MouseEvent) => {
        setIsDragging(true);
        setStartPan({ x: e.clientX - offset.x, y: e.clientY - offset.y });
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging) return;
        setOffset({
            x: e.clientX - startPan.x,
            y: e.clientY - startPan.y
        });
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const handleSave = () => {
        if (!image || !canvasRef.current) return;

        // Create a temporary canvas for the final cropped output
        const outputCanvas = document.createElement('canvas');
        outputCanvas.width = 400;
        outputCanvas.height = 400;
        const ctx = outputCanvas.getContext('2d');
        if (!ctx) return;

        // Draw exactly what we see in the circular mask area
        const canvas = canvasRef.current;
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        // Calculate source rectangle mapping
        // Logic: map the 400x400 output canvas to the center 300x300 (r=150) of the preview canvas
        // But simpler: just re-render the image with the same transforms relative to the new center

        const outCenterX = outputCanvas.width / 2;
        const outCenterY = outputCanvas.height / 2;

        ctx.save();
        // The offset and scale are relative to the preview canvas center.
        // We apply them to the output canvas center.
        ctx.translate(outCenterX + offset.x, outCenterY + offset.y);
        ctx.scale(scale, scale);
        ctx.translate(-image.width / 2, -image.height / 2);
        ctx.drawImage(image, 0, 0);
        ctx.restore();

        // Clip to circle in output
        ctx.globalCompositeOperation = "destination-in";
        ctx.beginPath();
        ctx.arc(outCenterX, outCenterY, 200, 0, Math.PI * 2); // Full width circle for output
        ctx.fill();

        outputCanvas.toBlob((blob) => {
            if (blob) onCropComplete(blob);
        }, "image/png");
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4">
            <div className="relative w-full max-w-md bg-zinc-900 rounded-3xl overflow-hidden shadow-2xl p-6">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-white font-serif text-xl">จัดองค์ประกอบรูปภาพ</h3>
                    <button onClick={onCancel} className="text-gray-400 hover:text-white"><X /></button>
                </div>

                <div className="relative w-full aspect-square bg-black rounded-xl overflow-hidden cursor-move touch-none border border-white/10"
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                >
                    <canvas
                        ref={canvasRef}
                        width={400}
                        height={400}
                        className="w-full h-full"
                    />
                </div>

                <div className="mt-6 flex items-center gap-4">
                    <button onClick={() => setScale(s => Math.max(0.1, s - 0.1))} className="p-2 text-gray-400 hover:text-white"><ZoomOut /></button>
                    <input
                        type="range"
                        min="0.1"
                        max="3"
                        step="0.05"
                        value={scale}
                        onChange={(e) => setScale(parseFloat(e.target.value))}
                        className="flex-1 accent-white"
                    />
                    <button onClick={() => setScale(s => Math.min(5, s + 0.1))} className="p-2 text-gray-400 hover:text-white"><ZoomIn /></button>
                </div>

                <div className="mt-6 flex gap-3">
                    <button onClick={onCancel} className="flex-1 py-3 bg-white/10 text-white rounded-xl hover:bg-white/20 transition-colors">
                        ยกเลิก
                    </button>
                    <button onClick={handleSave} className="flex-1 py-3 bg-white text-charcoal font-bold rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center gap-2">
                        <Check size={18} /> บันทึก
                    </button>
                </div>
            </div>
        </div>
    );
}
