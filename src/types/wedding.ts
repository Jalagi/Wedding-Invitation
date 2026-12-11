export type LanguageCode = 'en' | 'mr' | 'te';

export interface LocalizedText {
  en: string;
  mr: string;
  te: string;
}

export interface FamilyPair {
  id: string;
  wife: string;
  husband: string;
}

export interface WeddingEvent {
  id: string;
  type: 'pratanam' | 'haldi' | 'mehendi' | 'sangeet' | 'wedding' | 'feast' | 'reception' | 'custom';
  title: LocalizedText;
  date: string; // Display date string or ISO
  time: string;
  venue: string;
  address?: string;
  description: LocalizedText;
  enabled: boolean;
}

export interface WeddingThemeSettings {
  accentGold: string;
  primaryMaroon: string;
  enablePetals: boolean;
  enableMusicByDefault: boolean;
}

export interface RsvpEntry {
  id: string;
  guestName: string;
  attendees: number;
  status: 'attending' | 'not_attending';
  message?: string;
  submittedAt: string;
}

export interface WeddingData {
  id: string;
  isSampleData?: boolean;
  invocations: LocalizedText;
  bride: {
    name: string;
    honorific: string;
    qualification: string;
    parents: string;
    motherName: string;
    fatherName: string;
    relationNote: string;
    residence: string;
  };
  groom: {
    name: string;
    honorific: string;
    qualification: string;
    parents: string;
    motherName: string;
    fatherName: string;
    relationNote: string;
    residence: string;
  };
  ceremony: {
    title: LocalizedText;
    isoDateTime: string; // e.g., "2027-02-11T12:30:00+05:30"
    displayDate: string;
    dayName: LocalizedText;
    hinduTithi: LocalizedText;
    muhurthamTime: string;
    feastTime: string;
  };
  venue: {
    name: string;
    hall: string;
    address: string;
    city: string;
    district: string;
    googleMapsQuery: string;
  };
  pratanam: {
    enabled: boolean;
    hostName: string;
    date: string;
    dayName: LocalizedText;
    time: string;
    feastTime: string;
    address: string;
    contactNumbers: string[];
  };
  reception: {
    enabled: boolean;
    date: string;
    time: string;
    venue: string;
    address: string;
    notes: string;
  };
  grandparents: {
    brideGrandparents: string;
    groomGrandparents: string;
    needsConfirmationNote?: string;
  };
  eldersAapleVinit: string[];
  invitingFamilies: FamilyPair[];
  youngsters: string[];
  welcomingCommittee: FamilyPair[];
  pillarsOfSupport: string[];
  littleInviters: string[];
  senderFirm: {
    senderName: string;
    firmName: string;
  };
  poeticInvitation: LocalizedText;
  closingWish: LocalizedText;
  events: WeddingEvent[];
  originalMarathiCardText: string;
  extractedUnclearNotes: string[];
  theme: WeddingThemeSettings;
  publicUrlOverride?: string;
  updatedAt: string;
}
