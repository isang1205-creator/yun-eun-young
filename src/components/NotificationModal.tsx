import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Bell, X, Sparkles, Clock, Check } from 'lucide-react';

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationModal: React.FC<NotificationModalProps> = ({ isOpen, onClose }) => {
  const [reminderTime, setReminderTime] = useState('21:00');
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [savedToast, setSavedToast] = useState(false);

  if (!isOpen) return null;

  const handleSaveReminder = () => {
    setSavedToast(true);
    setTimeout(() => {
      setSavedToast(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm select-none">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="relative w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-amber-100"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center">
            <Bell className="w-4 h-4" />
          </div>
          <h3 className="text-base font-bold text-gray-900 font-serif-kr">칭찬 알림 및 응원</h3>
        </div>

        {/* Daily message */}
        <div className="bg-amber-50/70 p-4 rounded-2xl border border-amber-200/60 mb-5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>오늘의 따뜻한 한 줄</span>
          </div>
          <p className="text-xs text-gray-700 leading-relaxed font-serif-kr">
            "바쁜 일상 속에서도 나를 챙기는 1분의 칭찬이 내일을 살아갈 가장 큰 힘이 됩니다."
          </p>
        </div>

        {/* Daily Reminder Setting */}
        <div className="space-y-3 bg-gray-50 p-4 rounded-2xl mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-gray-800">
              <Clock className="w-4 h-4 text-gray-500" />
              <span>매일 칭찬 저금통 알림</span>
            </div>
            <input
              type="checkbox"
              checked={reminderEnabled}
              onChange={(e) => setReminderEnabled(e.target.checked)}
              className="w-4 h-4 accent-[#605917] rounded cursor-pointer"
            />
          </div>

          {reminderEnabled && (
            <div className="pt-2 flex items-center justify-between text-xs text-gray-600">
              <span>알림 받을 시간:</span>
              <input
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="bg-white border border-gray-300 rounded-lg px-2 py-1 text-xs font-medium focus:outline-none"
              />
            </div>
          )}
        </div>

        <button
          onClick={handleSaveReminder}
          className="w-full py-3 rounded-xl bg-[#605917] hover:bg-[#4d4711] text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm"
        >
          {savedToast ? (
            <>
              <Check className="w-4 h-4" />
              <span>설정이 저장되었습니다!</span>
            </>
          ) : (
            <span>알림 설정 저장</span>
          )}
        </button>
      </motion.div>
    </div>
  );
};
