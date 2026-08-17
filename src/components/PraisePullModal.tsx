import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PraiseItem } from '../types';
import { Heart, Sparkles, X, Share2, Volume2, RefreshCw, Check } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sound } from '../utils/sound';

interface PraisePullModalProps {
  isOpen: boolean;
  onClose: () => void;
  praises: PraiseItem[];
  onToggleFavorite: (id: string) => void;
  onUpdateNote?: (id: string, note: string) => void;
}

export const PraisePullModal: React.FC<PraisePullModalProps> = ({
  isOpen,
  onClose,
  praises,
  onToggleFavorite,
  onUpdateNote,
}) => {
  const [currentPraise, setCurrentPraise] = useState<PraiseItem | null>(null);
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [reflection, setReflection] = useState('');
  const [showNoteInput, setShowNoteInput] = useState(false);

  // Pick a random praise or prioritize unread/favorites
  const pickRandomPraise = () => {
    if (praises.length === 0) return;
    sound.playChime();

    // Trigger gentle celebratory sparkle confetti
    try {
      confetti({
        particleCount: 35,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#FBBF24', '#F472B6', '#38BDF8', '#C084FC', '#FDE68A'],
        ticks: 200,
        gravity: 0.8,
      });
    } catch (e) {
      // Ignore confetti fallback
    }

    const randomIndex = Math.floor(Math.random() * praises.length);
    const chosen = praises[randomIndex];
    setCurrentPraise(chosen);
    setReflection(chosen.note || '');
    setShowNoteInput(false);
  };

  useEffect(() => {
    if (isOpen) {
      pickRandomPraise();
    } else {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsSpeaking(false);
    }
  }, [isOpen]);

  const handleSpeak = () => {
    if (!currentPraise || typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(currentPraise.content);
    utterance.lang = 'ko-KR';
    utterance.rate = 0.92; // warm and calm pace
    utterance.pitch = 1.05;

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopy = () => {
    if (!currentPraise) return;
    navigator.clipboard.writeText(`[칭찬 저금통]\n"${currentPraise.content}"\n- ${currentPraise.sender}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveNote = () => {
    if (currentPraise && onUpdateNote) {
      onUpdateNote(currentPraise.id, reflection);
      setShowNoteInput(false);
    }
  };

  const categoryLabels: Record<string, string> = {
    self: '스스로에게',
    work: '일과 성취',
    relationship: '따뜻한 관계',
    growth: '성장과 도전',
    daily: '소소한 일상',
    ai: '마음 요정',
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.85, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-sm bg-gradient-to-b from-[#FFFDF9] to-[#F7FAFD] rounded-3xl p-6 shadow-2xl border border-amber-100/80 overflow-hidden"
        >
          {/* Top ambient glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-20 bg-amber-200/30 rounded-full blur-2xl pointer-events-none" />

          {/* Close button */}
          <button
            id="close-praise-modal"
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center text-gray-500 hover:text-gray-800 transition-all z-10"
          >
            <X className="w-5 h-5" />
          </button>

          {currentPraise ? (
            <div className="flex flex-col items-center text-center pt-2">
              {/* Glowing Orb badge */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.1 }}
                className="w-14 h-14 rounded-full flex items-center justify-center mb-4 shadow-lg"
                style={{
                  background:
                    currentPraise.color === 'pink'
                      ? 'radial-gradient(circle at 30% 30%, #FDF2F8, #F472B6)'
                      : currentPraise.color === 'blue'
                      ? 'radial-gradient(circle at 30% 30%, #F0F9FF, #38BDF8)'
                      : currentPraise.color === 'lavender'
                      ? 'radial-gradient(circle at 30% 30%, #FAF5FF, #C084FC)'
                      : 'radial-gradient(circle at 30% 30%, #FFFBEB, #FBBF24)',
                  boxShadow: '0 0 24px rgba(251, 191, 36, 0.4)',
                }}
              >
                <Sparkles className="w-6 h-6 text-white drop-shadow" />
              </motion.div>

              {/* Tag & Sender */}
              <div className="flex items-center gap-2 mb-3">
                <span className="text-[12px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-100/80 text-amber-900 border border-amber-200/60">
                  {categoryLabels[currentPraise.category] || '따뜻한 칭찬'}
                </span>
                <span className="text-[13px] text-gray-500 font-medium">
                  from. {currentPraise.sender}
                </span>
              </div>

              {/* Praise Content Box */}
              <div className="my-3 px-4 py-5 bg-white/90 rounded-2xl border border-amber-100 shadow-sm w-full">
                <p className="text-[17px] sm:text-[18px] text-gray-800 leading-relaxed font-serif-kr font-medium select-text">
                  "{currentPraise.content}"
                </p>
              </div>

              {/* Reflection Note preview if exists */}
              {currentPraise.note && !showNoteInput && (
                <div className="w-full bg-amber-50/70 rounded-xl p-2.5 mb-3 text-left border border-amber-100/60 text-xs text-amber-900">
                  <span className="font-semibold">💭 나의 메모:</span> {currentPraise.note}
                </div>
              )}

              {/* Action buttons bar */}
              <div className="flex items-center justify-center gap-3 my-2">
                <button
                  id="favorite-praise-btn"
                  onClick={() => {
                    sound.playHeart();
                    onToggleFavorite(currentPraise.id);
                  }}
                  className={`p-2.5 rounded-full border transition-all flex items-center gap-1 text-xs font-medium ${
                    currentPraise.isFavorite
                      ? 'bg-rose-50 border-rose-200 text-rose-600'
                      : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                  title="보관함에 보관하기"
                >
                  <Heart
                    className={`w-4 h-4 ${currentPraise.isFavorite ? 'fill-rose-500 text-rose-500' : ''}`}
                  />
                  <span>{currentPraise.isFavorite ? '소장중' : '소장'}</span>
                </button>

                <button
                  id="speak-praise-btn"
                  onClick={handleSpeak}
                  className={`p-2.5 rounded-full border transition-all flex items-center gap-1 text-xs font-medium ${
                    isSpeaking
                      ? 'bg-amber-100 border-amber-300 text-amber-900 animate-pulse'
                      : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                  title="음성으로 듣기"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{isSpeaking ? '재생중' : '듣기'}</span>
                </button>

                <button
                  id="copy-praise-btn"
                  onClick={handleCopy}
                  className="p-2.5 rounded-full border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 transition-all flex items-center gap-1 text-xs font-medium"
                  title="복사하기"
                >
                  {copied ? <Check className="w-4 h-4 text-green-600" /> : <Share2 className="w-4 h-4" />}
                  <span>{copied ? '복사됨' : '공유'}</span>
                </button>
              </div>

              {/* Reflection Note Input Toggle */}
              {showNoteInput ? (
                <div className="w-full mt-2 mb-3">
                  <textarea
                    value={reflection}
                    onChange={(e) => setReflection(e.target.value)}
                    placeholder="이 칭찬을 읽고 떠오른 생각이나 다짐을 남겨보세요..."
                    className="w-full text-xs p-2.5 rounded-xl border border-amber-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                    rows={2}
                  />
                  <div className="flex justify-end gap-2 mt-1">
                    <button
                      onClick={() => setShowNoteInput(false)}
                      className="text-xs px-2.5 py-1 text-gray-500"
                    >
                      취소
                    </button>
                    <button
                      onClick={handleSaveNote}
                      className="text-xs px-3 py-1 bg-amber-600 text-white rounded-lg font-medium"
                    >
                      메모 저장
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setShowNoteInput(true)}
                  className="text-xs text-amber-800 hover:text-amber-950 underline underline-offset-2 my-1"
                >
                  {currentPraise.note ? '✏️ 메모 수정하기' : '✏️ 한 줄 생각 남기기'}
                </button>
              )}

              {/* Bottom Main Button: Draw another */}
              <div className="w-full mt-4 flex gap-2">
                <button
                  id="draw-another-btn"
                  onClick={pickRandomPraise}
                  className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-[#695F16] to-[#80741E] text-white font-bold text-sm shadow-md hover:opacity-95 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="w-4 h-4" />
                  하나 더 꺼내기
                </button>
                <button
                  onClick={onClose}
                  className="py-3 px-4 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium text-sm transition-all"
                >
                  닫기
                </button>
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-gray-500">
              저금통에 담긴 칭찬이 없어요. 먼저 칭찬을 기록해보세요!
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
