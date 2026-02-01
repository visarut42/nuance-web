"use client";

import React, { useRef, useState } from 'react';
import { Stage, Layer, Line } from 'react-konva';
import { Eraser, Pencil, Undo, Paintbrush, Highlighter, Download, MousePointer2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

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
    '#F4F1DE', // Cream (Eraser-ish)
];

export default function CoCreateCanvas() {
    const [tool, setTool] = useState<string>('basic');
    const [color, setColor] = useState('#2D2D2D');
    const [size, setSize] = useState(3);
    const [lines, setLines] = useState<LineData[]>([]);
    const isDrawing = useRef(false);
    const stageRef = useRef<any>(null);

    const currentBrush = Object.values(BRUSH_TYPES).find(b => b.tool === tool) || BRUSH_TYPES.BASIC;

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
        link.download = 'nuance-masterpiece.png';
        link.href = uri;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="relative w-full h-[600px] bg-paper border border-stone-200 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row">

            {/* Floating Toolbar (Desktop: Left, Mobile: Bottom) */}
            <div className="absolute left-4 top-4 bottom-4 w-20 z-10 hidden md:flex flex-col gap-6 p-3 glass-dark rounded-full items-center justify-between text-white">
                <div className="flex flex-col gap-4">
                    {Object.values(BRUSH_TYPES).map((b) => (
                        <button
                            key={b.tool}
                            onClick={() => setTool(b.tool)}
                            className={`p-3 rounded-full transition-all ${tool === b.tool ? 'bg-white text-charcoal shadow-lg scale-110' : 'text-white/70 hover:bg-white/10'}`}
                            title={b.label}
                        >
                            <b.icon size={20} />
                        </button>
                    ))}
                    <div className="h-px w-full bg-white/20 my-2" />
                    <button
                        onClick={() => setTool('eraser')}
                        className={`p-3 rounded-full transition-all ${tool === 'eraser' ? 'bg-white text-charcoal shadow-lg scale-110' : 'text-white/70 hover:bg-white/10'}`}
                        title="Eraser"
                    >
                        <Eraser size={20} />
                    </button>
                </div>

                <div className="flex flex-col gap-3 items-center">
                    {PALETTE.map((c) => (
                        <button
                            key={c}
                            onClick={() => setColor(c)}
                            className={`w-6 h-6 rounded-full border-2 transition-all ${color === c ? 'border-white scale-125' : 'border-transparent scale-100 hover:scale-110'}`}
                            style={{ backgroundColor: c }}
                        />
                    ))}
                    <input
                        type="color"
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                        className="w-8 h-8 rounded-full overflow-hidden cursor-pointer opacity-0 absolute bottom-20"
                    />
                </div>

                <button onClick={handleUndo} className="p-3 text-white/70 hover:text-white hover:bg-white/10 rounded-full">
                    <Undo size={20} />
                </button>
            </div>

            {/* Top Bar for Size & Meta */}
            <div className="absolute top-4 left-28 right-4 z-10 flex justify-between items-center pointer-events-none">
                <div className="glass px-4 py-2 rounded-full flex items-center gap-4 pointer-events-auto">
                    <span className="text-xs font-mono text-charcoal/80 uppercase tracking-widest">Brush Size: {size}px</span>
                    <input
                        type="range"
                        min="1"
                        max="40"
                        value={size}
                        onChange={(e) => setSize(Number(e.target.value))}
                        className="w-32 accent-charcoal"
                    />
                </div>
                <button onClick={handleDownload} className="glass px-4 py-2 rounded-full flex items-center gap-2 text-charcoal hover:bg-white pointer-events-auto transition-colors">
                    <Download size={16} /> <span className="text-sm font-medium">Save to Gallery</span>
                </button>
            </div>

            {/* Drawing Stage */}
            <div className="w-full h-full bg-[#FDFBF7] cursor-crosshair">
                <Stage
                    width={1200}
                    height={800}
                    onMouseDown={handleMouseDown}
                    onMousemove={handleMouseMove}
                    onMouseup={handleMouseUp}
                    ref={stageRef}
                    className="touch-none"
                >
                    <Layer>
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
            </div>
        </div>
    );
}
