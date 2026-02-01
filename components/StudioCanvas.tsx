"use client";

import React, { useRef, useState, useEffect } from 'react';
import { Stage, Layer, Line } from 'react-konva';
import { Eraser, Pencil, Undo, Paintbrush, Highlighter, Download, ArrowLeft, Maximize2, Share2, Save, X, Check } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { MOCK_USERS } from '@/lib/data';

interface LineData {
    tool: string;
    points: number[];
    color: string;
    size: number;
    opacity: number;
    tension: number;
}

const BRUSH_TYPES = {
    BASIC: { tool: 'basic', icon: Pencil, label: 'Sketch Pencil', tension: 0.5, opacity: 1 },
    WATERCOLOR: { tool: 'watercolor', icon: Paintbrush, label: 'Watercolor Brush', tension: 0.2, opacity: 0.4 },
    MARKER: { tool: 'marker', icon: Highlighter, label: 'Chisel Marker', tension: 0, opacity: 0.8 },
};

const PALETTE = [
    '#2D2D2D', // Charcoal
    '#E63946', // Red
    '#F4A261', // Orange
    '#E9C46A', // Yellow
    '#2A9D8F', // Teal
    '#264653', // Dark Blue
    '#FDFBF7', // Off-white
];

export default function StudioCanvas() {
    const router = useRouter();
    const [tool, setTool] = useState<string>('basic');
    const [color, setColor] = useState('#2D2D2D');
    const [size, setSize] = useState(3);
    const [lines, setLines] = useState<LineData[]>([]);
    const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
    const [showShareModal, setShowShareModal] = useState(false);
    const [selectedFriends, setSelectedFriends] = useState<string[]>([]);

    const isDrawing = useRef(false);
    const stageRef = useRef<any>(null);

    const currentBrush = Object.values(BRUSH_TYPES).find(b => b.tool === tool) || BRUSH_TYPES.BASIC;

    useEffect(() => {
        const updateSize = () => {
            setDimensions({
                width: window.innerWidth,
                height: window.innerHeight
            });
        };
        updateSize();
        window.addEventListener('resize', updateSize);
        return () => window.removeEventListener('resize', updateSize);
    }, []);

    const handleMouseDown = (e: any) => {
        isDrawing.current = true;
        const pos = e.target.getStage().getPointerPosition();
        setLines([...lines, {
            tool,
            points: [pos.x, pos.y],
            color: tool === 'eraser' ? '#FDFBF7' : color,
            size: tool === 'eraser' ? size * 5 : size,
            opacity: tool === 'eraser' ? 1 : currentBrush.opacity,
            tension: currentBrush.tension
        }]);
    };

    const handleMouseMove = (e: any) => {
        if (!isDrawing.current) return;
        const stage = e.target.getStage();
        const point = stage.getPointerPosition();
        let lastLine = lines[lines.length - 1];
        lastLine.points = lastLine.points.concat([point.x, point.y]);
        lines.splice(lines.length - 1, 1, lastLine);
        setLines(lines.concat());
    };

    const handleMouseUp = () => {
        isDrawing.current = false;
    };

    const handleUndo = () => setLines(lines.slice(0, -1));

    const handleDownload = () => {
        const uri = stageRef.current.toDataURL();
        const link = document.createElement('a');
        link.download = 'my-sketch.png';
        link.href = uri;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const toggleFriendSelection = (id: string) => {
        if (selectedFriends.includes(id)) {
            setSelectedFriends(selectedFriends.filter(fid => fid !== id));
        } else {
            setSelectedFriends([...selectedFriends, id]);
        }
    };

    const handleSendToFriends = () => {
        if (selectedFriends.length === 0) return;

        // In a real app, this would send API requests
        const names = MOCK_USERS.filter(u => selectedFriends.includes(u.id)).map(u => u.name).join(", ");
        alert(`ส่งผลงานให้ ${names} เรียบร้อยแล้ว!`);
        setShowShareModal(false);
        setSelectedFriends([]);
    };

    if (dimensions.width === 0) return null; // Wait for mount

    return (
        <div className="relative w-screen h-screen bg-[#FDFBF7] overflow-hidden">

            {/* Back Button */}
            <button
                onClick={() => router.back()}
                className="absolute top-4 left-4 z-50 p-3 bg-white/80 border border-gray-200 rounded-full hover:bg-white text-charcoal shadow-sm transition-all"
            >
                <ArrowLeft size={20} />
            </button>

            {/* Floating Toolbar (Left) */}
            <div className="absolute left-4 top-24 bottom-24 w-16 z-40 flex flex-col gap-4 p-2 bg-charcoal/90 backdrop-blur-md rounded-full items-center justify-between text-white shadow-2xl">
                <div className="flex flex-col gap-4 items-center w-full pt-4">
                    {Object.values(BRUSH_TYPES).map((b) => (
                        <button
                            key={b.tool}
                            onClick={() => setTool(b.tool)}
                            className={`p-2.5 rounded-full transition-all ${tool === b.tool ? 'bg-white text-charcoal shadow-lg scale-110' : 'text-white/60 hover:bg-white/10'}`}
                            title={b.label}
                        >
                            <b.icon size={20} />
                        </button>
                    ))}
                    <div className="h-px w-8 bg-white/20 my-1" />
                    <button
                        onClick={() => setTool('eraser')}
                        className={`p-2.5 rounded-full transition-all ${tool === 'eraser' ? 'bg-white text-charcoal shadow-lg scale-110' : 'text-white/60 hover:bg-white/10'}`}
                        title="Eraser"
                    >
                        <Eraser size={20} />
                    </button>
                </div>

                <div className="flex flex-col gap-3 items-center w-full pb-4">
                    {PALETTE.map((c) => (
                        <button
                            key={c}
                            onClick={() => setColor(c)}
                            className={`w-5 h-5 rounded-full border-2 transition-all ${color === c ? 'border-white scale-125 ring-2 ring-white/20' : 'border-transparent scale-100 hover:scale-110'}`}
                            style={{ backgroundColor: c }}
                        />
                    ))}
                    <div className="relative">
                        <input
                            type="color"
                            value={color}
                            onChange={(e) => setColor(e.target.value)}
                            className="w-6 h-6 rounded-full overflow-hidden cursor-pointer opacity-0"
                        />
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full pointer-events-none" style={{ backgroundColor: color === 'custom' ? color : undefined }} />
                    </div>
                </div>

                <button onClick={handleUndo} className="p-3 text-white/70 hover:text-white hover:bg-white/10 rounded-full mb-2">
                    <Undo size={18} />
                </button>
            </div>

            {/* Top Controls */}
            <div className="absolute top-4 left-24 right-4 z-40 flex justify-between items-center pointer-events-none">
                <div className="bg-white/90 backdrop-blur px-6 py-2 rounded-full flex items-center gap-4 shadow-sm border border-gray-100 pointer-events-auto">
                    <span className="text-xs font-mono text-charcoal/80 uppercase tracking-widest">Size</span>
                    <input
                        type="range"
                        min="1"
                        max="50"
                        value={size}
                        onChange={(e) => setSize(Number(e.target.value))}
                        className="w-32 accent-charcoal"
                    />
                </div>

                <div className="flex gap-3 pointer-events-auto">
                    <button
                        onClick={() => setShowShareModal(true)}
                        className="bg-white text-charcoal px-4 py-2.5 rounded-full flex items-center gap-2 hover:bg-gray-50 shadow-md border border-gray-200 transition-all"
                    >
                        <Share2 size={16} /> <span className="text-sm font-medium">Share</span>
                    </button>
                    <button
                        onClick={() => {
                            if (!stageRef.current) return;
                            const uri = stageRef.current.toDataURL();

                            // Save to LocalStorage
                            try {
                                const storedProfile = localStorage.getItem("my_profile");
                                if (storedProfile) {
                                    const profile = JSON.parse(storedProfile);
                                    const newSketch = {
                                        id: `sketch-${Date.now()}`,
                                        title: "ภาพร่างใหม่",
                                        desc: "สร้างจาก Studio Canvas",
                                        src: uri,
                                        artistId: profile.id,
                                        isSketch: true // You might want to add this field to your type or just infer it
                                    };

                                    const updatedProfile = {
                                        ...profile,
                                        artworks: [newSketch, ...profile.artworks],
                                        stats: { ...profile.stats, works: profile.stats.works + 1 }
                                    };

                                    localStorage.setItem("my_profile", JSON.stringify(updatedProfile));
                                    alert("บันทึกภาพร่างเรียบร้อย! ไปที่หน้าโปรไฟล์เพื่อดูผลงานของคุณ");
                                } else {
                                    alert("ไม่พบข้อมูลผู้ใช้ กรุณากลับไปหน้าหลัก");
                                }
                            } catch (error) {
                                console.error("Save failed", error);
                                alert("เกิดข้อผิดพลาดในการบันทึก");
                            }
                        }}
                        className="bg-white text-charcoal px-4 py-2.5 rounded-full flex items-center gap-2 hover:bg-gray-50 shadow-md border border-gray-200 transition-all"
                    >
                        <Save size={16} /> <span className="text-sm font-medium">Save to Sketches</span>
                    </button>
                    <button onClick={handleDownload} className="bg-charcoal text-white px-6 py-2.5 rounded-full flex items-center gap-2 hover:bg-black shadow-lg transition-all">
                        <Download size={16} /> <span className="text-sm font-medium">Download</span>
                    </button>
                </div>
            </div>

            {/* Drawing Stage */}
            <Stage
                width={dimensions.width}
                height={dimensions.height}
                onMouseDown={handleMouseDown}
                onMousemove={handleMouseMove}
                onMouseup={handleMouseUp}
                ref={stageRef}
                className="cursor-crosshair touch-none"
            >
                <Layer>
                    {/* Background rectangle to ensure white bg on save */}
                    <Line points={[0, 0, dimensions.width, 0, dimensions.width, dimensions.height, 0, dimensions.height]} fill="#FDFBF7" closed={true} />

                    {lines.map((line, i) => (
                        <Line
                            key={i}
                            points={line.points}
                            stroke={line.color}
                            strokeWidth={line.size}
                            tension={line.tension}
                            lineCap="round"
                            lineJoin="round"
                            opacity={line.opacity}
                            globalCompositeOperation={
                                line.tool === 'eraser' ? 'destination-out' : 'source-over'
                            }
                        />
                    ))}
                </Layer>
            </Stage>

            {/* Share Modal */}
            {showShareModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col h-[500px]">
                        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                            <h3 className="font-bold text-lg text-charcoal">ส่งให้เพื่อน</h3>
                            <button onClick={() => setShowShareModal(false)} className="text-gray-400 hover:text-charcoal p-1">
                                <X size={24} />
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-2">
                            {MOCK_USERS.map(user => (
                                <div
                                    key={user.id}
                                    onClick={() => toggleFriendSelection(user.id)}
                                    className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer border transition-all ${selectedFriends.includes(user.id)
                                            ? 'border-charcoal bg-gray-50'
                                            : 'border-transparent hover:bg-gray-50'
                                        }`}
                                >
                                    <div className="relative">
                                        <div className="w-10 h-10 rounded-full overflow-hidden">
                                            <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                                        </div>
                                        {selectedFriends.includes(user.id) && (
                                            <div className="absolute -bottom-1 -right-1 bg-charcoal text-white rounded-full p-0.5 border-2 border-white">
                                                <Check size={10} strokeWidth={4} />
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <p className="font-bold text-sm text-charcoal">{user.name}</p>
                                        <p className="text-xs text-gray-500">{user.role}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="p-4 border-t border-gray-100 bg-gray-50">
                            <button
                                onClick={handleSendToFriends}
                                disabled={selectedFriends.length === 0}
                                className="w-full bg-charcoal text-white py-3 rounded-xl font-bold hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                ส่ง ({selectedFriends.length})
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
