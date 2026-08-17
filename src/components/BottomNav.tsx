import React from 'react';
import { Home, PlusCircle, Archive } from 'lucide-react';
import { sound } from '../utils/sound';

export type TabType = 'home' | 'record' | 'archive';

interface BottomNavProps {
  currentTab: TabType;
  onChangeTab: (tab: TabType) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentTab, onChangeTab }) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 max-w-md mx-auto bg-white/95 backdrop-blur-md border-t border-slate-200/80 rounded-t-[28px] shadow-[0_-8px_30px_rgba(0,0,0,0.06)] px-6 py-2.5">
      <div className="flex items-center justify-around">
        {/* Home Tab */}
        <button
          id="tab-home"
          onClick={() => {
            if (currentTab !== 'home') sound.playHeart();
            onChangeTab('home');
          }}
          className="flex flex-col items-center justify-center transition-all group"
        >
          {currentTab === 'home' ? (
            <div className="w-12 h-10 rounded-full bg-[#FEF3C7] flex flex-col items-center justify-center shadow-xs">
              <Home className="w-5 h-5 text-[#605917]" strokeWidth={2.4} />
              <span className="text-[10px] font-bold text-[#605917] leading-none mt-0.5">홈</span>
            </div>
          ) : (
            <div className="w-12 h-10 flex flex-col items-center justify-center text-gray-400 group-hover:text-gray-600">
              <Home className="w-5 h-5" strokeWidth={1.8} />
              <span className="text-[10px] font-medium leading-none mt-0.5">홈</span>
            </div>
          )}
        </button>

        {/* Record Tab */}
        <button
          id="tab-record"
          onClick={() => {
            if (currentTab !== 'record') sound.playHeart();
            onChangeTab('record');
          }}
          className="flex flex-col items-center justify-center transition-all group"
        >
          {currentTab === 'record' ? (
            <div className="w-12 h-10 rounded-full bg-[#FEF3C7] flex flex-col items-center justify-center shadow-xs">
              <PlusCircle className="w-5 h-5 text-[#605917]" strokeWidth={2.4} />
              <span className="text-[10px] font-bold text-[#605917] leading-none mt-0.5">기록</span>
            </div>
          ) : (
            <div className="w-12 h-10 flex flex-col items-center justify-center text-gray-400 group-hover:text-gray-600">
              <PlusCircle className="w-5 h-5" strokeWidth={1.8} />
              <span className="text-[10px] font-medium leading-none mt-0.5">기록</span>
            </div>
          )}
        </button>

        {/* Archive Tab */}
        <button
          id="tab-archive"
          onClick={() => {
            if (currentTab !== 'archive') sound.playHeart();
            onChangeTab('archive');
          }}
          className="flex flex-col items-center justify-center transition-all group"
        >
          {currentTab === 'archive' ? (
            <div className="w-12 h-10 rounded-full bg-[#FEF3C7] flex flex-col items-center justify-center shadow-xs">
              <Archive className="w-5 h-5 text-[#605917]" strokeWidth={2.4} />
              <span className="text-[10px] font-bold text-[#605917] leading-none mt-0.5">저장소</span>
            </div>
          ) : (
            <div className="w-12 h-10 flex flex-col items-center justify-center text-gray-400 group-hover:text-gray-600">
              <Archive className="w-5 h-5" strokeWidth={1.8} />
              <span className="text-[10px] font-medium leading-none mt-0.5">저장소</span>
            </div>
          )}
        </button>
      </div>
    </nav>
  );
};
