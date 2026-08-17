import React, { useState } from 'react';
import { motion } from 'motion/react';
import { PraiseItem } from '../types';
import { Sparkles } from 'lucide-react';
import { sound } from '../utils/sound';

interface JarVisualProps {
  praises: PraiseItem[];
  onPullPraise: () => void;
}

export const JarVisual: React.FC<JarVisualProps> = ({ praises, onPullPraise }) => {
  const [isShaking, setIsShaking] = useState(false);

  const handleJarClick = () => {
    setIsShaking(true);
    sound.playDrop();
    setTimeout(() => setIsShaking(false), 500);
  };

  // Select up to 7 visual orbs to represent contents realistically
  const displayOrbs = praises.slice(0, Math.min(praises.length, 7));

  return (
    <div className="relative flex flex-col items-center justify-center my-4 select-none">
      {/* Sparkle ambient accents */}
      <div className="absolute -top-3 left-10 text-amber-300/60 animate-pulse pointer-events-none">
        <Sparkles className="w-5 h-5" />
      </div>
      <div className="absolute top-12 right-8 text-sky-300/60 animate-pulse pointer-events-none">
        <Sparkles className="w-4 h-4" />
      </div>

      {/* Main Glass Globe Jar Container */}
      <motion.div
        id="praise-globe"
        onClick={handleJarClick}
        animate={isShaking ? { rotate: [-2, 2, -2, 2, 0], y: [-3, 3, -3, 0] } : {}}
        transition={{ duration: 0.4 }}
        className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-full cursor-pointer group"
        style={{
          background: 'radial-gradient(circle at 50% 28%, rgba(255, 255, 255, 0.95) 0%, rgba(240, 245, 250, 0.7) 60%, rgba(220, 230, 242, 0.5) 100%)',
          boxShadow: '0 20px 40px -15px rgba(100, 130, 165, 0.25), inset 0 2px 6px rgba(255, 255, 255, 0.9), inset 0 -4px 12px rgba(180, 200, 220, 0.35)',
          border: '1.5px solid rgba(255, 255, 255, 0.85)',
        }}
      >
        {/* Glossy top-right glass reflection */}
        <div 
          className="absolute top-7 right-7 w-12 h-12 rounded-full pointer-events-none opacity-80"
          style={{
            background: 'radial-gradient(circle, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0) 70%)',
          }}
        />

        {/* Glossy top edge highlight */}
        <div 
          className="absolute top-2 left-1/2 -translate-x-1/2 w-40 h-10 rounded-full pointer-events-none opacity-60"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0) 80%)',
          }}
        />

        {/* Lower pink liquid / soft cushion base */}
        <div 
          className="absolute bottom-0 left-0 right-0 h-[48%] rounded-b-full overflow-hidden pointer-events-none"
          style={{
            background: 'linear-gradient(180deg, rgba(252, 228, 236, 0.75) 0%, rgba(248, 205, 218, 0.92) 100%)',
            borderTop: '1px solid rgba(255, 255, 255, 0.7)',
            boxShadow: 'inset 0 4px 12px rgba(244, 143, 177, 0.25)',
          }}
        >
          {/* Subtle wave curve highlight */}
          <div className="w-full h-2 bg-gradient-to-r from-transparent via-white/50 to-transparent" />
        </div>

        {/* Glowing floating praise orbs inside the jar */}
        <div className="absolute inset-0 rounded-full overflow-hidden pointer-events-none p-6">
          {/* Default prominent yellow orb (Left-center in pink section) */}
          <motion.div
            animate={{
              y: [0, -6, 0],
              x: [0, 2, 0],
            }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute left-[26%] bottom-[24%] w-10 h-10 rounded-full"
            style={{
              background: 'radial-gradient(circle at 35% 35%, #FFFBEB 0%, #FCD34D 40%, #F59E0B 90%)',
              boxShadow: '0 0 20px 8px rgba(252, 211, 77, 0.75), 0 0 35px rgba(245, 158, 11, 0.4)',
              filter: 'blur(0.5px)',
            }}
          />

          {/* Default soft glowing yellow orb (Center-top in pink section) */}
          <motion.div
            animate={{
              y: [0, -7, 0],
              x: [0, -3, 0],
            }}
            transition={{ duration: 5.1, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
            className="absolute left-[48%] bottom-[33%] w-9 h-9 rounded-full"
            style={{
              background: 'radial-gradient(circle at 35% 35%, #FEF9C3 0%, #FBBF24 50%, #D97706 95%)',
              boxShadow: '0 0 22px 9px rgba(251, 191, 36, 0.7), 0 0 30px rgba(217, 119, 6, 0.35)',
              filter: 'blur(0.8px)',
            }}
          />

          {/* Default glowing sky-blue orb (Right in pink section) */}
          <motion.div
            animate={{
              y: [0, -8, 0],
              x: [0, 3, 0],
            }}
            transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 1.6 }}
            className="absolute right-[28%] bottom-[20%] w-9 h-9 rounded-full"
            style={{
              background: 'radial-gradient(circle at 35% 35%, #F0F9FF 0%, #7DD3FC 50%, #38BDF8 95%)',
              boxShadow: '0 0 22px 8px rgba(56, 189, 248, 0.7), 0 0 32px rgba(14, 165, 233, 0.35)',
              filter: 'blur(0.8px)',
            }}
          />

          {/* Optional extra orbs when user adds more praises */}
          {displayOrbs.length > 3 && (
            <motion.div
              animate={{ y: [0, -5, 0], x: [0, -2, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 2.2 }}
              className="absolute left-[38%] bottom-[16%] w-8 h-8 rounded-full"
              style={{
                background: 'radial-gradient(circle at 35% 35%, #FDF2F8 0%, #F472B6 50%, #DB2777 95%)',
                boxShadow: '0 0 18px 6px rgba(244, 114, 182, 0.65)',
                filter: 'blur(0.6px)',
              }}
            />
          )}

          {displayOrbs.length > 5 && (
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
              className="absolute right-[38%] bottom-[32%] w-7 h-7 rounded-full"
              style={{
                background: 'radial-gradient(circle at 35% 35%, #F5F3FF 0%, #C084FC 50%, #9333EA 95%)',
                boxShadow: '0 0 16px 5px rgba(192, 132, 252, 0.65)',
                filter: 'blur(0.6px)',
              }}
            />
          )}
        </div>

        {/* Ambient bottom soft shadow beneath glass */}
        <div 
          className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-48 h-6 rounded-full -z-10"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(120, 150, 180, 0.25) 0%, rgba(120, 150, 180, 0) 75%)',
          }}
        />
      </motion.div>

      {/* Floating Badge: "현재 모인 칭찬: 12개" */}
      <motion.div
        id="praise-counter-badge"
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={onPullPraise}
        className="relative -mt-6 z-10 bg-white/95 backdrop-blur-md px-6 py-2.5 rounded-full shadow-[0_4px_16px_rgba(90,80,20,0.12)] border border-white/80 cursor-pointer flex items-center gap-2 group transition-all"
      >
        <span className="text-[15px] font-bold text-[#625A19] tracking-tight">
          현재 모인 칭찬: {praises.length}개
        </span>
      </motion.div>
    </div>
  );
};
