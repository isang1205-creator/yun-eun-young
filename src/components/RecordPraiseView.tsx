import React, { useState } from 'react';
import { motion } from 'motion/react';
import { PraiseItem, PraiseCategory, OrbColor } from '../types';
import { Sparkles, Plus, Wand2, Check, ArrowLeft } from 'lucide-react';
import { sound } from '../utils/sound';
import confetti from 'canvas-confetti';

interface RecordPraiseViewProps {
  onAddPraise: (praise: Omit<PraiseItem, 'id' | 'createdAt' | 'isFavorite' | 'isRead' | 'readCount'>) => void;
  onGoHome: () => void;
}

export const RecordPraiseView: React.FC<RecordPraiseViewProps> = ({ onAddPraise, onGoHome }) => {
  const [content, setContent] = useState('');
  const [sender, setSender] = useState('나에게');
  const [category, setCategory] = useState<PraiseCategory>('self');
  const [color, setColor] = useState<OrbColor>('gold');
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [aiTopic, setAiTopic] = useState('');

  const orbColors: { key: OrbColor; label: string; bg: string; glow: string }[] = [
    { key: 'gold', label: '황금빛 (성취·빛)', bg: '#FBBF24', glow: 'rgba(251,191,36,0.6)' },
    { key: 'pink', label: '분홍빛 (다정·사랑)', bg: '#F472B6', glow: 'rgba(244,114,182,0.6)' },
    { key: 'blue', label: '하늘빛 (평온·휴식)', bg: '#38BDF8', glow: 'rgba(56,189,248,0.6)' },
    { key: 'lavender', label: '보랏빛 (지혜·위로)', bg: '#C084FC', glow: 'rgba(192,132,252,0.6)' },
    { key: 'mint', label: '민트빛 (새싹·시작)', bg: '#34D399', glow: 'rgba(52,211,153,0.6)' },
  ];

  const quickSenders = ['나에게', '가족', '친구', '동료/선배', '마음 요정'];

  const quickMoods = [
    '오늘 하루도 버텨낸 나에게',
    '사소한 일이지만 해냈어요',
    '지치고 피곤해서 위로가 필요해요',
    '새로운 도전을 시도했어요',
    '남들에게 말 못 할 고민이 있어요',
  ];

  const handleAiGenerate = async (presetMood?: string) => {
    const promptMood = presetMood || aiTopic || '오늘 하루 열심히 살아온 나에게 따뜻한 위로';
    setIsAiGenerating(true);

    try {
      const response = await fetch('/api/gemini/generate-praise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: promptMood,
          sender: '마음 요정',
          mood: promptMood,
        }),
      });

      const data = await response.json();
      if (data.praise) {
        setContent(data.praise);
        setSender('마음 요정');
        setCategory('ai');
        setColor('gold');
      }
    } catch (err) {
      console.error('AI praise error', err);
      setContent('오늘 하루도 정말 고생 많았어요. 당신의 작은 발걸음들이 모여 소중한 길을 만들고 있어요.');
      setSender('마음 요정');
    } finally {
      setIsAiGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    sound.playDrop();

    try {
      confetti({
        particleCount: 25,
        spread: 50,
        origin: { y: 0.7 },
        colors: ['#FBBF24', '#F472B6', '#38BDF8'],
      });
    } catch (e) {}

    onAddPraise({
      content: content.trim(),
      sender: sender.trim() || '나에게',
      category,
      color,
    });

    onGoHome();
  };

  return (
    <div className="w-full max-w-md mx-auto px-5 py-4 pb-24 select-none">
      {/* Header Bar */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onGoHome}
          className="p-2 -ml-2 rounded-full hover:bg-black/5 text-gray-600 flex items-center gap-1 text-sm font-medium"
        >
          <ArrowLeft className="w-5 h-5 text-[#605917]" />
          <span>홈으로</span>
        </button>
        <h2 className="text-lg font-bold text-[#625A19] font-serif-kr">칭찬 한 조각 넣기</h2>
        <div className="w-16" />
      </div>

      {/* AI Assistant helper card */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50/70 border border-amber-200/80 rounded-2xl p-4 mb-5 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-7 h-7 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-sm">
            <Wand2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#625A19]">마음 요정의 칭찬 받기 (AI)</h3>
            <p className="text-[11px] text-gray-600">스스로 칭찬하기 쑥스럽다면 마음 요정에게 부탁해보세요</p>
          </div>
        </div>

        {/* Quick mood chips */}
        <div className="flex flex-wrap gap-1.5 my-2">
          {quickMoods.map((mood) => (
            <button
              key={mood}
              type="button"
              disabled={isAiGenerating}
              onClick={() => handleAiGenerate(mood)}
              className="text-[11px] px-2.5 py-1 rounded-full bg-white/90 border border-amber-200 text-amber-900 hover:bg-amber-100 transition-all text-left"
            >
              {mood}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={isAiGenerating}
          onClick={() => handleAiGenerate()}
          className="w-full mt-2 py-2 px-3 rounded-xl bg-amber-600/90 hover:bg-amber-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-sm active:scale-[0.99]"
        >
          {isAiGenerating ? (
            <>
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
              <span>따뜻한 칭찬 구슬을 빚는 중...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI 맞춤 따뜻한 위로 칭찬 생성하기</span>
            </>
          )}
        </button>
      </div>

      {/* Manual Input Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Praise Textarea */}
        <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm focus-within:ring-2 focus-within:ring-[#80741E]/40 focus-within:border-[#80741E]">
          <label className="block text-xs font-bold text-gray-700 mb-1.5">
            어떤 칭찬이나 위로를 저금할까요? <span className="text-amber-600">*</span>
          </label>
          <textarea
            required
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="예: 오늘 회의에서 내 의견을 똑부러지게 말했다. 나 자신 칭찬해!"
            className="w-full text-sm text-gray-800 focus:outline-none placeholder:text-gray-400 resize-none font-serif-kr"
          />
          <div className="text-right text-[11px] text-gray-400 mt-1">
            {content.length}자
          </div>
        </div>

        {/* Sender field */}
        <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm">
          <label className="block text-xs font-bold text-gray-700 mb-2">
            누가 해준 칭찬인가요?
          </label>
          <div className="flex flex-wrap gap-1.5 mb-2.5">
            {quickSenders.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSender(s)}
                className={`text-xs px-3 py-1 rounded-full border transition-all ${
                  sender === s
                    ? 'bg-[#605917] text-white border-[#605917]'
                    : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={sender}
            onChange={(e) => setSender(e.target.value)}
            placeholder="직접 입력 (예: 친구 하은, 팀장님 등)"
            className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-1 focus:ring-[#80741E]"
          />
        </div>

        {/* Category selector */}
        <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm">
          <label className="block text-xs font-bold text-gray-700 mb-2">
            칭찬 카테고리
          </label>
          <div className="grid grid-cols-3 gap-2 text-xs">
            {[
              { key: 'self', label: '🌱 스스로' },
              { key: 'daily', label: '☀️ 일상' },
              { key: 'work', label: '💼 일/공부' },
              { key: 'growth', label: '🚀 성장' },
              { key: 'relationship', label: '💌 관계' },
              { key: 'ai', label: '✨ 마음 요정' },
            ].map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setCategory(cat.key as PraiseCategory)}
                className={`py-2 px-2 rounded-xl border font-medium text-center transition-all ${
                  category === cat.key
                    ? 'bg-amber-50 border-amber-400 text-amber-900 font-bold'
                    : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Orb Color Selection */}
        <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm">
          <label className="block text-xs font-bold text-gray-700 mb-2">
            칭찬 구슬 색상 고르기
          </label>
          <div className="flex items-center justify-between px-2">
            {orbColors.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => setColor(c.key)}
                className="relative flex flex-col items-center gap-1 group"
              >
                <div
                  className={`w-9 h-9 rounded-full transition-transform flex items-center justify-center ${
                    color === c.key ? 'scale-110 ring-2 ring-offset-2 ring-[#605917]' : 'hover:scale-105'
                  }`}
                  style={{
                    backgroundColor: c.bg,
                    boxShadow: `0 0 12px ${c.glow}`,
                  }}
                >
                  {color === c.key && <Check className="w-4 h-4 text-white drop-shadow" />}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!content.trim()}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#625A19] to-[#80741E] text-white font-bold text-base shadow-lg shadow-amber-950/15 hover:opacity-95 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none"
        >
          <Plus className="w-5 h-5" />
          <span>저금통에 칭찬 구슬 넣기</span>
        </button>
      </form>
    </div>
  );
};
