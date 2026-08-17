import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Header } from './components/Header';
import { JarVisual } from './components/JarVisual';
import { PraisePullModal } from './components/PraisePullModal';
import { RecordPraiseView } from './components/RecordPraiseView';
import { ArchiveView } from './components/ArchiveView';
import { ProfileModal } from './components/ProfileModal';
import { NotificationModal } from './components/NotificationModal';
import { BottomNav, TabType } from './components/BottomNav';
import { DEFAULT_PRAISES } from './data/defaultPraises';
import { PraiseItem, UserProfile } from './types';
import { Heart } from 'lucide-react';
import { sound } from './utils/sound';

const STORAGE_KEY = 'praise_piggy_bank_data_v1';
const PROFILE_STORAGE_KEY = 'praise_piggy_bank_profile_v1';

const DEFAULT_PROFILE: UserProfile = {
  nickname: '소중한 나',
  avatarUrl: 'https://images.unsplash.com/photo-1559454403-b8fb88521f11?w=150&auto=format&fit=crop&q=80',
  motto: '오늘도 따뜻한 마음을 저금해요 ✨',
};

export default function App() {
  const [praises, setPraises] = useState<PraiseItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Storage read error', e);
    }
    return DEFAULT_PRAISES;
  });

  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Profile read error', e);
    }
    return DEFAULT_PROFILE;
  });

  const [currentTab, setCurrentTab] = useState<TabType>('home');
  const [isPullModalOpen, setIsPullModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(praises));
    } catch (e) {
      console.warn('Storage save error', e);
    }
  }, [praises]);

  // Sync profile to local storage
  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch (e) {
      console.warn('Profile save error', e);
    }
  }, [profile]);

  const handlePullPraise = () => {
    sound.playHeart();
    setIsPullModalOpen(true);
  };

  const handleAddPraise = (newPraiseData: Omit<PraiseItem, 'id' | 'createdAt' | 'isFavorite' | 'isRead' | 'readCount'>) => {
    const newPraise: PraiseItem = {
      ...newPraiseData,
      id: 'praise-' + Date.now(),
      createdAt: new Date().toISOString(),
      isFavorite: false,
      isRead: false,
      readCount: 0,
    };
    setPraises((prev) => [newPraise, ...prev]);
  };

  const handleToggleFavorite = (id: string) => {
    setPraises((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isFavorite: !p.isFavorite } : p))
    );
  };

  const handleUpdateNote = (id: string, note: string) => {
    setPraises((prev) =>
      prev.map((p) => (p.id === id ? { ...p, note } : p))
    );
  };

  const handleDeletePraise = (id: string) => {
    setPraises((prev) => prev.filter((p) => p.id !== id));
  };

  const handleResetDefaults = () => {
    setPraises(DEFAULT_PRAISES);
  };

  const handleImportPraises = (imported: PraiseItem[]) => {
    setPraises(imported);
  };

  return (
    <div className="min-h-screen w-full flex justify-center bg-[#D6E6F5] sm:py-6 selection:bg-amber-200">
      {/* Mobile Frame Container */}
      <main
        id="main-app-container"
        className="w-full max-w-[430px] min-h-screen sm:min-h-[860px] sm:max-h-[920px] sm:rounded-[36px] bg-gradient-to-b from-[#FAFDFE] via-[#E8F3FC] to-[#D5E8F8] flex flex-col justify-between shadow-2xl relative overflow-hidden"
      >
        {/* Top Header */}
        <Header
          profile={profile}
          onOpenProfile={() => setIsProfileModalOpen(true)}
          onOpenNotifications={() => setIsNotificationModalOpen(true)}
          unreadCount={praises.filter((p) => !p.isRead).length}
        />

        {/* Tab Content */}
        <div className="flex-1 flex flex-col overflow-y-auto scrollbar-none">
          <AnimatePresence mode="wait">
            {currentTab === 'home' && (
              <motion.div
                key="home-view"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="flex-1 flex flex-col items-center justify-between px-6 pb-28 pt-2"
              >
                {/* Hero Title & Subtitle */}
                <div className="text-center mt-3 select-none">
                  <h2
                    id="hero-greeting"
                    className="text-[26px] sm:text-[28px] font-bold text-[#1A202C] tracking-tight mb-2 font-serif-kr"
                  >
                    오늘도 수고했어요
                  </h2>
                  <p className="text-[15px] sm:text-[16px] text-[#4A5568] font-normal tracking-tight">
                    당신을 위한 따뜻한 말들이 기다리고 있어요.
                  </p>
                </div>

                {/* Central Glass Globe Jar with glowing praise orbs */}
                <JarVisual praises={praises} onPullPraise={handlePullPraise} />

                {/* Main Action CTA Button: "♡ 칭찬 하나 꺼내기" */}
                <div className="w-full flex flex-col items-center select-none mt-2">
                  <motion.button
                    id="pull-praise-btn"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handlePullPraise}
                    className="w-full max-w-[320px] h-[58px] rounded-full bg-gradient-to-r from-[#625A19] via-[#6D641B] to-[#7B7120] text-white font-bold text-[18px] shadow-[0_8px_20px_rgba(98,90,25,0.28)] hover:shadow-[0_10px_24px_rgba(98,90,25,0.36)] transition-all flex items-center justify-center gap-2.5 active:scale-[0.98] border border-amber-200/30"
                  >
                    <Heart className="w-5 h-5 text-white stroke-[2.2]" />
                    <span className="tracking-tight">칭찬 하나 꺼내기</span>
                  </motion.button>

                  <p className="text-[13px] text-[#718096] text-center mt-3 font-normal">
                    마음이 힘들 때 언제든 꺼내보세요.
                  </p>
                </div>
              </motion.div>
            )}

            {currentTab === 'record' && (
              <motion.div
                key="record-view"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="flex-1"
              >
                <RecordPraiseView
                  onAddPraise={handleAddPraise}
                  onGoHome={() => setCurrentTab('home')}
                />
              </motion.div>
            )}

            {currentTab === 'archive' && (
              <motion.div
                key="archive-view"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="flex-1"
              >
                <ArchiveView
                  praises={praises}
                  onToggleFavorite={handleToggleFavorite}
                  onDeletePraise={handleDeletePraise}
                  onGoHome={() => setCurrentTab('home')}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Navigation Bar */}
        <BottomNav currentTab={currentTab} onChangeTab={(tab) => setCurrentTab(tab)} />

        {/* Praise Pull Modal */}
        <PraisePullModal
          isOpen={isPullModalOpen}
          onClose={() => setIsPullModalOpen(false)}
          praises={praises}
          onToggleFavorite={handleToggleFavorite}
          onUpdateNote={handleUpdateNote}
        />

        {/* Profile / Stats Modal */}
        <ProfileModal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
          praises={praises}
          profile={profile}
          onUpdateProfile={(updated) => setProfile(updated)}
          onResetDefaults={handleResetDefaults}
          onImportPraises={handleImportPraises}
        />

        {/* Daily Notification Reminder Modal */}
        <NotificationModal
          isOpen={isNotificationModalOpen}
          onClose={() => setIsNotificationModalOpen(false)}
        />
      </main>
    </div>
  );
}
