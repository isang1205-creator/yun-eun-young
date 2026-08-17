export type PraiseCategory = 'self' | 'work' | 'relationship' | 'growth' | 'daily' | 'ai';

export type OrbColor = 'gold' | 'pink' | 'blue' | 'lavender' | 'mint' | 'orange';

export interface PraiseItem {
  id: string;
  content: string;
  sender: string; // e.g. "나에게", "팀장님", "친구 지우", "엄마", "마음 우체부"
  category: PraiseCategory;
  color: OrbColor;
  createdAt: string; // ISO string
  isFavorite: boolean;
  isRead: boolean;
  readCount: number;
  note?: string; // Additional feelings when opened
}

export interface UserProfile {
  nickname: string;
  avatarUrl: string;
  motto?: string;
}

export interface UserStats {
  totalOpened: number;
  streakDays: number;
  lastOpenedDate: string;
  nickname: string;
}
