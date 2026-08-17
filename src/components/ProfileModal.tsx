import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { User, X, Sparkles, Award, RotateCcw, Download, Upload, Camera, Link, Check, Edit2 } from 'lucide-react';
import { PraiseItem, UserProfile } from '../types';
import { sound } from '../utils/sound';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  praises: PraiseItem[];
  profile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  onResetDefaults: () => void;
  onImportPraises: (imported: PraiseItem[]) => void;
}

// Curated warm, high quality preset avatar images (hotlinked reliable Unsplash photos + illustrations)
const PRESET_AVATARS = [
  {
    id: 'bear',
    name: '포근한 곰돌이',
    url: 'https://images.unsplash.com/photo-1559454403-b8fb88521f11?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'cat',
    name: '다정한 고양이',
    url: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'dog',
    name: '행복한 강아지',
    url: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'flower',
    name: '노란 데이지',
    url: 'https://images.unsplash.com/photo-1606041008023-472dfb5e530f?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'coffee',
    name: '따뜻한 라떼',
    url: 'https://images.unsplash.com/photo-1517256064527-09c73fc73e38?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'sun',
    name: '햇살 품은 풍경',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=150&auto=format&fit=crop&q=80',
  },
];

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  praises,
  profile,
  onUpdateProfile,
  onResetDefaults,
  onImportPraises,
}) => {
  const [nickname, setNickname] = useState(profile.nickname);
  const [motto, setMotto] = useState(profile.motto || '');
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl || '');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [tempUrl, setTempUrl] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [imgError, setImgError] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const favoriteCount = praises.filter((p) => p.isFavorite).length;
  const selfCount = praises.filter((p) => p.category === 'self' || p.sender === '나에게').length;

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('이미지 크기는 5MB 이하로 올려주세요.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setAvatarUrl(result);
        setImgError(false);
        sound.playHeart();
      };
      reader.readAsDataURL(file);
    }
  };

  const handleApplyUrl = () => {
    if (tempUrl.trim()) {
      setAvatarUrl(tempUrl.trim());
      setImgError(false);
      setShowUrlInput(false);
      setTempUrl('');
      sound.playHeart();
    }
  };

  const handleSaveProfile = () => {
    onUpdateProfile({
      nickname: nickname.trim() || '소중한 나',
      avatarUrl: avatarUrl,
      motto: motto.trim(),
    });
    sound.playDrop();
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 800);
  };

  const handleExport = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(praises, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `칭찬저금통_백업_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], 'UTF-8');
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (Array.isArray(parsed)) {
            onImportPraises(parsed);
            alert('칭찬 데이터를 성공적으로 불러왔습니다!');
          }
        } catch (err) {
          alert('올바른 파일 형식이 아닙니다.');
        }
      };
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm select-none">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="relative w-full max-w-sm max-h-[90vh] bg-white rounded-3xl p-6 shadow-2xl border border-amber-100 overflow-y-auto scrollbar-none"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors z-10"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Profile Avatar & Interactive Image Picker */}
        <div className="flex flex-col items-center text-center mt-1 mb-4">
          <div className="relative group">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="w-20 h-20 rounded-full border-3 border-[#605917] flex items-center justify-center overflow-hidden bg-[#FEF3C7] shadow-md cursor-pointer relative"
              title="사진 변경하기"
            >
              {avatarUrl && !imgError ? (
                <img
                  src={avatarUrl}
                  alt={nickname}
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              ) : (
                <User className="w-10 h-10 text-[#605917]" strokeWidth={2.2} />
              )}
              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Camera className="w-6 h-6 text-white drop-shadow" />
              </div>
            </div>

            {/* Camera action badge button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[#605917] hover:bg-[#4a4512] text-white flex items-center justify-center shadow-md border-2 border-white transition-all active:scale-95"
              title="사진 업로드"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageFileChange}
              className="hidden"
            />
          </div>

          {/* Preset or URL Image Selectors */}
          <div className="w-full mt-3">
            <div className="flex items-center justify-between text-[11px] text-gray-500 font-semibold mb-1.5 px-1">
              <span>추천 프로필 사진</span>
              <button
                type="button"
                onClick={() => setShowUrlInput(!showUrlInput)}
                className="text-amber-800 hover:text-amber-950 flex items-center gap-1 underline underline-offset-2"
              >
                <Link className="w-3 h-3" />
                <span>이미지 링크 입력</span>
              </button>
            </div>

            {/* Image URL input */}
            {showUrlInput && (
              <div className="flex gap-1.5 mb-2.5 p-2 bg-amber-50/70 rounded-xl border border-amber-200/60">
                <input
                  type="url"
                  value={tempUrl}
                  onChange={(e) => setTempUrl(e.target.value)}
                  placeholder="https://... 이미지 URL 붙여넣기"
                  className="flex-1 text-xs px-2.5 py-1.5 rounded-lg border border-amber-300 bg-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
                <button
                  type="button"
                  onClick={handleApplyUrl}
                  className="px-3 py-1.5 bg-[#605917] text-white rounded-lg text-xs font-bold shrink-0"
                >
                  적용
                </button>
              </div>
            )}

            {/* Preset Avatar Selection Grid */}
            <div className="flex items-center justify-center gap-2 overflow-x-auto py-1">
              {PRESET_AVATARS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setAvatarUrl(preset.url);
                    setImgError(false);
                    sound.playHeart();
                  }}
                  className={`w-9 h-9 rounded-full overflow-hidden border-2 transition-all shrink-0 ${
                    avatarUrl === preset.url
                      ? 'border-[#605917] scale-110 shadow-sm ring-2 ring-amber-300'
                      : 'border-gray-200 hover:border-amber-400 opacity-80 hover:opacity-100'
                  }`}
                  title={preset.name}
                >
                  <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setAvatarUrl('');
                  sound.playHeart();
                }}
                className={`w-9 h-9 rounded-full flex items-center justify-center bg-[#FEF3C7] border-2 transition-all shrink-0 ${
                  !avatarUrl
                    ? 'border-[#605917] scale-110 shadow-sm ring-2 ring-amber-300'
                    : 'border-gray-200 hover:border-amber-400 opacity-80'
                }`}
                title="기본 아이콘"
              >
                <User className="w-4 h-4 text-[#605917]" />
              </button>
            </div>
          </div>

          {/* Profile Name & Cheering Motto inputs */}
          <div className="w-full mt-3 space-y-2">
            <div>
              <label className="block text-left text-[11px] font-bold text-gray-600 mb-1">
                닉네임
              </label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="닉네임을 입력하세요"
                className="w-full text-xs px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#605917] focus:bg-white font-medium"
              />
            </div>
            <div>
              <label className="block text-left text-[11px] font-bold text-gray-600 mb-1">
                나를 위한 응원 한마디
              </label>
              <input
                type="text"
                value={motto}
                onChange={(e) => setMotto(e.target.value)}
                placeholder="예: 오늘도 따뜻한 마음을 저금해요 ✨"
                className="w-full text-xs px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#605917] focus:bg-white font-medium"
              />
            </div>

            <button
              type="button"
              onClick={handleSaveProfile}
              className="w-full py-2.5 rounded-xl bg-[#605917] hover:bg-[#4a4512] text-white text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-1.5 mt-2 active:scale-[0.98]"
            >
              {isSaved ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>프로필이 저장되었습니다!</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>프로필 변경사항 저장</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="bg-amber-50/60 p-2.5 rounded-2xl text-center border border-amber-100/60">
            <div className="text-[10px] text-gray-500 mb-0.5">모인 칭찬</div>
            <div className="text-base font-bold text-[#605917]">{praises.length}개</div>
          </div>
          <div className="bg-rose-50/60 p-2.5 rounded-2xl text-center border border-rose-100/60">
            <div className="text-[10px] text-gray-500 mb-0.5">소장함</div>
            <div className="text-base font-bold text-rose-600">{favoriteCount}개</div>
          </div>
          <div className="bg-sky-50/60 p-2.5 rounded-2xl text-center border border-sky-100/60">
            <div className="text-[10px] text-gray-500 mb-0.5">셀프 칭찬</div>
            <div className="text-base font-bold text-sky-600">{selfCount}개</div>
          </div>
        </div>

        {/* Level / Badge */}
        <div className="bg-gradient-to-r from-amber-50 to-yellow-50 p-3 rounded-2xl border border-amber-200/60 flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-full bg-amber-400 text-white flex items-center justify-center shadow-sm shrink-0">
            <Award className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-amber-950">칭찬 부자 배지 획득! 🌟</div>
            <div className="text-[11px] text-amber-800">
              {praises.length >= 10 ? '마음이 따뜻한 빛으로 가득 찼어요' : '칭찬을 조금 더 모아보세요'}
            </div>
          </div>
        </div>

        {/* Data Management Actions */}
        <div className="space-y-1.5 border-t border-gray-100 pt-3 text-xs text-gray-600">
          <button
            onClick={handleExport}
            className="w-full py-2 px-3 rounded-xl bg-gray-50 hover:bg-gray-100 flex items-center justify-between transition-all"
          >
            <span className="flex items-center gap-2">
              <Download className="w-3.5 h-3.5 text-gray-500" />
              <span className="text-[11px]">칭찬 데이터 백업 (JSON)</span>
            </span>
            <span className="text-[10px] text-gray-400">내보내기</span>
          </button>

          <label className="w-full py-2 px-3 rounded-xl bg-gray-50 hover:bg-gray-100 flex items-center justify-between transition-all cursor-pointer">
            <span className="flex items-center gap-2">
              <Upload className="w-3.5 h-3.5 text-gray-500" />
              <span className="text-[11px]">칭찬 데이터 복원</span>
            </span>
            <span className="text-[10px] text-gray-400">불러오기</span>
            <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
          </label>

          <button
            onClick={() => {
              if (confirm('기본 칭찬 12개로 초기화하시겠습니까?')) {
                onResetDefaults();
                onClose();
              }
            }}
            className="w-full py-2 px-3 rounded-xl hover:bg-rose-50 text-rose-600 flex items-center justify-between transition-all"
          >
            <span className="flex items-center gap-2">
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="text-[11px]">기본 12개 칭찬으로 되돌리기</span>
            </span>
            <span className="text-[10px] text-rose-400">초기화</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
