import React from 'react';
import { User, Bell, Volume2, VolumeX } from 'lucide-react';
import { sound } from '../utils/sound';
import { UserProfile } from '../types';

interface HeaderProps {
  profile: UserProfile;
  onOpenProfile: () => void;
  onOpenNotifications: () => void;
  unreadCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  profile,
  onOpenProfile,
  onOpenNotifications,
  unreadCount = 0,
}) => {
  const [soundOn, setSoundOn] = React.useState(true);
  const [imgError, setImgError] = React.useState(false);

  const toggleMute = () => {
    const newState = sound.toggleSound();
    setSoundOn(newState);
  };

  return (
    <header className="w-full flex items-center justify-between px-6 py-4 select-none">
      <button
        id="profile-btn"
        onClick={onOpenProfile}
        className="w-10 h-10 rounded-full flex items-center justify-center text-[#554D12] hover:bg-black/5 active:scale-95 transition-all"
        aria-label="프로필 및 통계"
      >
        {profile.avatarUrl && !imgError ? (
          <img
            src={profile.avatarUrl}
            alt={profile.nickname}
            onError={() => setImgError(true)}
            className="w-8 h-8 rounded-full object-cover border-2 border-[#605917] shadow-xs"
          />
        ) : (
          <div className="w-8 h-8 rounded-full border-2 border-[#605917] flex items-center justify-center bg-[#FEF3C7]">
            <User className="w-5 h-5 text-[#605917]" strokeWidth={2.2} />
          </div>
        )}
      </button>

      <h1 
        id="app-title"
        className="text-[22px] font-bold text-[#625A19] tracking-tight font-serif-kr select-none flex items-center gap-1.5"
      >
        칭찬 저금통
      </h1>

      <div className="flex items-center gap-1">
        <button
          id="sound-toggle-btn"
          onClick={toggleMute}
          className="w-8 h-8 rounded-full flex items-center justify-center text-[#736B28] hover:bg-black/5 active:scale-95 transition-all"
          title={soundOn ? '효과음 켜짐' : '효과음 꺼짐'}
        >
          {soundOn ? (
            <Volume2 className="w-4 h-4 opacity-75" />
          ) : (
            <VolumeX className="w-4 h-4 opacity-50 text-gray-400" />
          )}
        </button>

        <button
          id="notification-btn"
          onClick={onOpenNotifications}
          className="w-10 h-10 rounded-full flex items-center justify-center text-[#605917] hover:bg-black/5 active:scale-95 transition-all relative"
          aria-label="알림 및 오늘의 격려"
        >
          <Bell className="w-6 h-6 text-[#605917]" strokeWidth={2.2} />
          {unreadCount > 0 && (
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-[#EBF3FA]" />
          )}
        </button>
      </div>
    </header>
  );
};
