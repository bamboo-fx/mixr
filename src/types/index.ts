export interface User {
  id: string;
  email: string;
  firstName: string;
  lastInitial: string;
  phoneNumber?: string;
  profilePictureUrl?: string;
  createdAt: Date;
  updatedAt: Date;
  fcmTokens: string[];
}

export interface Group {
  id: string;
  name: string;
  description: string;
  profilePictureUrl?: string;
  createdBy: string;
  members: string[];
  createdAt: Date;
  availableTimes: TimeSlot[];
  mixerScore: number;
}

export interface TimeSlot {
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  startTime: string; // "19:00"
  endTime: string; // "23:00"
}

export interface Mixer {
  id: string;
  name: string;
  theme: string;
  description: string;
  date: Date;
  status: MixerStatus;
  createdBy: string;
  participatingGroups: string[];
  location?: string;
  photos: string[];
  averageRating: number;
  superlatives: { [category: string]: SuperlativeResult };
  createdAt: Date;
}

export enum MixerStatus {
  PROPOSED = "proposed",
  CONFIRMED = "confirmed",
  IN_PROGRESS = "in_progress",
  COMPLETED = "completed",
  CANCELLED = "cancelled"
}

export interface RSVP {
  groupId: string;
  attendingMembers: string[];
  status: RSVPStatus;
  updatedAt: Date;
}

export enum RSVPStatus {
  PENDING = "pending",
  ACCEPTED = "accepted",
  DECLINED = "declined"
}

export interface Rating {
  userId: string;
  rating: number; // 1-5
  comment?: string;
  createdAt: Date;
}

export interface SuperlativeCategory {
  id: string;
  name: string;
  description: string;
}

export interface SuperlativeVote {
  voterId: string;
  nomineeId: string;
  createdAt: Date;
}

export interface SuperlativeResult {
  category: string;
  votes: { [userId: string]: string }; // voterId -> nomineeId
  winner?: string;
  winnerName?: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: NotificationType;
  data?: { [key: string]: any };
  read: boolean;
  createdAt: Date;
}

export enum NotificationType {
  MIXER_INVITATION = "mixer_invitation",
  MIXER_UPDATE = "mixer_update",
  RSVP_UPDATE = "rsvp_update",
  RATING_REMINDER = "rating_reminder",
  GROUP_INVITATION = "group_invitation",
  SUPERLATIVE_VOTING = "superlative_voting"
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface GroupsState {
  groups: Group[];
  isLoading: boolean;
  error: string | null;
}

export interface MixersState {
  upcomingMixers: Mixer[];
  pastMixers: Mixer[];
  currentProposals: Mixer[];
  highlights: Mixer[];
  leaderboard: Mixer[];
  isLoading: boolean;
  error: string | null;
}

// Navigation types
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

export type MainTabParamList = {
  MyGroups: undefined;
  Home: undefined;
  Mixers: undefined;
  Account: undefined;
};

export type GroupsStackParamList = {
  MyGroupsList: undefined;
  GroupDetails: { groupId: string };
  CreateGroup: undefined;
  EditGroup: { groupId: string };
};

export type MixersStackParamList = {
  MixersList: undefined;
  MixerDetails: { mixerId: string };
  CreateMixer: undefined;
  EditMixer: { mixerId: string };
};

export type AccountStackParamList = {
  AccountMain: undefined;
  EditProfile: undefined;
  Settings: undefined;
  Notifications: undefined;
};

// Form types
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastInitial: string;
  phoneNumber?: string;
}

export interface CreateGroupForm {
  name: string;
  description: string;
  profilePicture?: string;
}

export interface CreateMixerForm {
  name: string;
  theme: string;
  description: string;
  participatingGroups: string[];
  preferredDate?: Date;
  location?: string;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  nextPageToken?: string;
  hasMore: boolean;
}