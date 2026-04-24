import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface VirtualJoystickProps {
  onMove: (vector: { x: number; y: number }) => void;
}

export const VirtualJoystick: React.FC<VirtualJoystickProps> = ({ onMove }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isActive, setIsActive] = useState(false);

  const handlePointerMove = (e: React.PointerEvent | PointerEvent) => {
    if (!isActive || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    let dx = e.clientX - centerX;
    let dy = e.clientY - centerY;

    const distance = Math.sqrt(dx * dx + dy * dy);
    const maxRadius = rect.width / 2;

    if (distance > maxRadius) {
      dx = (dx / distance) * maxRadius;
      dy = (dy / distance) * maxRadius;
    }

    setPosition({ x: dx, y: dy });
    onMove({ x: dx / maxRadius, y: dy / maxRadius });
  };

  const handlePointerUp = () => {
    setIsActive(false);
    setPosition({ x: 0, y: 0 });
    onMove({ x: 0, y: 0 });
  };

  useEffect(() => {
    if (isActive) {
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
    }
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isActive]);

  return (
    <div 
      ref={containerRef}
      className="w-32 h-32 rounded-full bg-white/5 border border-white/10 backdrop-blur-md flex items-center justify-center touch-none pointer-events-auto"
      onPointerDown={(e) => {
        setIsActive(true);
        handlePointerMove(e);
      }}
    >
      <motion.div 
        animate={position}
        transition={{ type: 'spring', damping: 15, stiffness: 200, mass: 0.5 }}
        className="w-12 h-12 rounded-full bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.5)] flex items-center justify-center border-2 border-emerald-400"
      >
        <div className="w-2 h-2 bg-white/20 rounded-full" />
      </motion.div>
      
      {/* Visual rings */}
      <div className="absolute inset-2 border border-white/5 rounded-full pointer-events-none" />
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
        <div className="w-full h-[1px] bg-white/20 rotate-45" />
        <div className="w-full h-[1px] bg-white/20 -rotate-45" />
      </div>
    </div>
  );
};
