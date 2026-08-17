import React, { useState, useMemo } from 'react';
import { PraiseItem } from '../types';
import { Search, Heart, Sparkles, Trash2, Volume2, Share2, Filter, ArrowLeft } from 'lucide-react';
import { sound } from '../utils/sound';

interface ArchiveViewProps {
  praises: PraiseItem[];
  onToggleFavorite: (id: string) => void;
  onDeletePraise: (id: string) => void;
  onGoHome: () => void;
}

export const ArchiveView: React.FC<ArchiveViewProps> = ({
  praises,
  onToggleFavorite,
  onDeletePraise,
  onGoHome,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'favorite' | 'self' | 'others' | 'ai'>('all');
  const [selectedPraise, setSelectedPraise] = useState<PraiseItem | null>(null);

  const filteredPraises = useMemo(() => {
    return praises.filter((p) => {
      // Filter tab
      if (activeFilter === 'favorite' && !p.isFavorite) return false;
      if (activeFilter === 'self' && p.category !== 'self' && p.sender !== '나에게') return false;
      if (activeFilter === 'ai' && p.category !== 'ai' && p.sender !== '마음 요정' && p.sender !== '마음 우체부') return false;
      if (activeFilter === 'others' && (p.sender === '나에게' || p.category === 'self' || p.category === 'ai')) return false;

      // Search term
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        return p.content.toLowerCase().includes(query) || p.sender.toLowerCase().includes(query);
      }
      return true;
    });
  }, [praises, activeFilter, searchTerm]);

  const colorMap: Record<string, string> = {
    gold: '#FBBF24',
    pink: '#F472B6',
    blue: '#38BDF8',
    lavender: '#C084FC',
    mint: '#34D399',
    orange: '#FB923C',
  };

  const speakText = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ko-KR';
    utterance.rate = 0.92;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="w-full max-w-md mx-auto px-5 py-4 pb-24 select-none">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onGoHome}
          className="p-2 -ml-2 rounded-full hover:bg-black/5 text-gray-600 flex items-center gap-1 text-sm font-medium"
        >
          <ArrowLeft className="w-5 h-5 text-[#605917]" />
          <span>홈으로</span>
        </button>
        <h2 className="text-lg font-bold text-[#625A19] font-serif-kr">칭찬 보관함</h2>
        <div className="text-xs font-semibold px-2.5 py-1 bg-amber-100/80 text-amber-900 rounded-full">
          총 {praises.length}개
        </div>
      </div>

      {/* Search Input */}
      <div className="relative mb-3">
        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="칭찬 내용이나 작성자 검색..."
          className="w-full pl-10 pr-4 py-2.5 bg-white rounded-2xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#80741E]/40"
        />
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-3 scrollbar-none text-xs">
        {[
          { key: 'all', label: '전체' },
          { key: 'favorite', label: '⭐️ 소장함' },
          { key: 'self', label: '🌱 내가 쓴 글' },
          { key: 'others', label: '💌 받은 칭찬' },
          { key: 'ai', label: '✨ 마음 요정' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveFilter(tab.key as any)}
            className={`px-3 py-1.5 rounded-full whitespace-nowrap transition-all font-medium ${
              activeFilter === tab.key
                ? 'bg-[#605917] text-white shadow-sm'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* List of Praises */}
      {filteredPraises.length === 0 ? (
        <div className="py-16 text-center text-gray-400 text-xs">
          <Sparkles className="w-8 h-8 mx-auto mb-2 opacity-40 text-amber-500" />
          해당하는 칭찬 구슬이 없습니다.
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredPraises.map((praise) => {
            const orbHex = colorMap[praise.color] || '#FBBF24';
            return (
              <div
                key={praise.id}
                onClick={() => setSelectedPraise(praise)}
                className="bg-white/95 backdrop-blur-sm rounded-2xl p-4 border border-amber-100/70 shadow-sm hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="flex items-start gap-3">
                  {/* Glowing orb dot */}
                  <div
                    className="w-4 h-4 rounded-full mt-1 shrink-0"
                    style={{
                      backgroundColor: orbHex,
                      boxShadow: `0 0 10px ${orbHex}`,
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[11px] font-semibold text-gray-500">
                        from. {praise.sender}
                      </span>
                      <span className="text-[10px] text-gray-400">
                        {new Date(praise.createdAt).toLocaleDateString('ko-KR', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                    <p className="text-[14px] text-gray-800 font-serif-kr line-clamp-2 leading-relaxed">
                      {praise.content}
                    </p>
                    {praise.note && (
                      <div className="mt-2 text-[11px] text-amber-800 bg-amber-50/80 px-2.5 py-1 rounded-lg">
                        💭 {praise.note}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      sound.playHeart();
                      onToggleFavorite(praise.id);
                    }}
                    className="p-1 text-gray-300 hover:text-rose-500 transition-colors shrink-0"
                  >
                    <Heart
                      className={`w-4 h-4 ${praise.isFavorite ? 'fill-rose-500 text-rose-500' : ''}`}
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Praise Detail Popup */}
      {selectedPraise && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="relative w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-amber-100">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">
                from. {selectedPraise.sender}
              </span>
              <span className="text-xs text-gray-400">
                {new Date(selectedPraise.createdAt).toLocaleDateString('ko-KR')}
              </span>
            </div>

            <div className="my-4 p-4 bg-amber-50/50 rounded-2xl border border-amber-100">
              <p className="text-[16px] text-gray-800 leading-relaxed font-serif-kr font-medium">
                "{selectedPraise.content}"
              </p>
            </div>

            {selectedPraise.note && (
              <div className="mb-4 p-3 bg-gray-50 rounded-xl text-xs text-gray-700">
                <span className="font-semibold">💭 나의 메모:</span> {selectedPraise.note}
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <div className="flex gap-2">
                <button
                  onClick={() => speakText(selectedPraise.content)}
                  className="p-2 rounded-full border border-gray-200 text-gray-600 hover:bg-gray-50"
                  title="듣기"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(selectedPraise.content);
                    alert('칭찬 글이 복사되었습니다.');
                  }}
                  className="p-2 rounded-full border border-gray-200 text-gray-600 hover:bg-gray-50"
                  title="복사"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    if (confirm('이 칭찬을 정말 삭제할까요?')) {
                      onDeletePraise(selectedPraise.id);
                      setSelectedPraise(null);
                    }
                  }}
                  className="p-2 rounded-full border border-red-100 text-red-500 hover:bg-red-50"
                  title="삭제"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={() => setSelectedPraise(null)}
                className="px-4 py-2 bg-[#605917] text-white rounded-xl text-xs font-bold"
              >
                확인
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
