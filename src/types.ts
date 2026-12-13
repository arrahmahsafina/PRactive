export type PrTrack =
  | 'Humas Government'
  | 'Humas BUMN'
  | 'Media Relations'
  | 'Corporate PR'
  | 'PR Agency & Strategy'
  | 'Crisis & Issue Management'
  | 'Digital PR'
  | 'Public Affairs'
  | 'CSR & Sustainability'
  | 'Event & Protocol'
  | 'Internal Communications'
  | 'Startup/Tech PR';

export type Affiliation =
  | 'PERHUMAS'
  | 'APPRI'
  | 'PRSI'
  | 'IABC Indonesia'
  | 'IPRA Indonesia'
  | 'FORHUMAS BUMN'
  | 'BAKOHUMAS'
  | 'ISKI';

export type SessionModeAvailability = 'Online' | 'Offline' | 'Online & Offline';

export type BookedSessionMode = 'Online' | 'Offline';

export type MenteeStage = 'Mahasiswa Komunikasi' | 'Fresh Graduate' | 'Praktisi Junior';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  stage: MenteeStage;
  role: 'member' | 'guest';
}

export type FeedbackTag =
  | 'Studi Kasus Relevan'
  | 'Praktis & Aplikatif'
  | 'Komunikatif'
  | 'Strategi Tajam'
  | 'Insight Industri Mendalam'
  | 'Ramah & Terbuka';

export interface ReviewItem {
  id: string;
  reviewerName: string;
  reviewerStage: MenteeStage;
  rating: number;
  tags: FeedbackTag[];
  comment: string;
  createdAt: string;
}

export interface MentorProfile {
  id: string;
  name: string;
  initials: string;
  avatarUrl?: string;
  avatarTheme: {
    bg: string;
    fg: string;
    accent: string;
  };
  role: string;
  organization: string;
  track: PrTrack;
  affiliation: Affiliation;
  experienceYears: number;
  modeAvailability: SessionModeAvailability;
  offlineCity?: string;
  offlineAreaHint?: string;
  bio: string;
  topics: string[];
  baseRating: number;
  baseReviewCount: number;
  initialReviews: ReviewItem[];
  availableTimeSlots: string[];
}

export interface ActionItem {
  id: string;
  text: string;
  done: boolean;
  targetDate?: string;
}

export interface SessionSummary {
  guidancePoints: string[];
  strategyRecommendation: string;
  actionItems: ActionItem[];
  authoredBy?: string;
  authorRole?: 'practitioner' | 'mentee';
  menteeNote?: string;
  updatedAt: string;
}

export interface BookingSession {
  id: string;
  mentorId: string;
  menteeName: string;
  menteeStage: MenteeStage;
  topic: string;
  date: string; // YYYY-MM-DD
  timeSlot: string;
  mode: BookedSessionMode;
  location: string;
  brief: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  summary?: SessionSummary;
  review?: ReviewItem;
  createdAt: string;
}
