export type Language = 'en' | 'hi';

export type NavSection =
  | 'dashboard'
  | 'chat'
  | 'schemes'
  | 'applications'
  | 'documents'
  | 'saved'
  | 'navigator'
  | 'notifications'
  | 'profile';

export interface BilingualText {
  en: string;
  hi: string;
}

export interface UserProfile {
  id: string;
  fullName: string;
  mobile: string;
  otpVerified: boolean;
  // Step 2
  age: number;
  state: string;
  district: string;
  occupation: string;
  language: Language;
  // Step 3
  annualIncome: number;
  areaType: 'rural' | 'urban';
  familySize: number;
  gender?: string;
  religion?: string;
  optionalDetails: {
    isStudent?: boolean;
    hasDisability?: boolean;
    isWidow?: boolean;
    isMarried?: boolean;
    ownsLand?: boolean;
    isBPL?: boolean;
    recentlyUnemployed?: boolean;
    category?: 'General' | 'OBC' | 'SC' | 'ST' | 'EWS';
  };
  createdAt: string;
  isDemoAccount?: boolean;
}

export interface RememberedFact {
  id: string;
  label: string;
  value: string;
  sourceConversationId?: string;
  updatedAt: string;
}

export interface UserMemory {
  lastMentionedSchemeId?: string;
  lastMentionedTopic?: string;
  lastTopicLabel?: string;
  pendingFollowUp?: {
    topic: string;
    step: number;
    context?: Record<string, string>;
  };
  rememberedFacts: RememberedFact[];
  recentTopics: string[];
  updatedAt: string;
}

export interface SchemeFormField {
  id: string;
  label: BilingualText;
  helpText: BilingualText;
  type: 'text' | 'number' | 'select' | 'date' | 'textarea';
  placeholder?: BilingualText;
  required: boolean;
  options?: { value: string; label: BilingualText }[];
  prefillKey?: keyof UserProfile | string;
}

export interface SchemeEligibilityRule {
  minAge?: number;
  maxAge?: number;
  maxIncome?: number;
  areaTypes?: ('rural' | 'urban')[];
  occupations?: string[];
  requiresStudent?: boolean;
  requiresLand?: boolean;
  requiresUnemployed?: boolean;
  requiresMarried?: boolean;
}

export interface Scheme {
  id: string;
  name: BilingualText;
  shortName: string;
  ministry: BilingualText;
  category:
    | 'agriculture'
    | 'health'
    | 'education'
    | 'housing'
    | 'pension'
    | 'employment'
    | 'welfare';
  description: BilingualText;
  benefits: BilingualText[];
  eligibilityCriteriaText: BilingualText[];
  rules: SchemeEligibilityRule;
  requiredDocuments: {
    id: string;
    name: BilingualText;
    description: BilingualText;
    maxSizeKB: number;
    acceptedFormats: string[];
  }[];
  officialPortal: {
    name: string;
    url: string;
  };
  lifeEvents: (
    | 'college'
    | 'unemployed'
    | 'married'
    | 'senior'
    | 'farming'
    | 'housing'
    | 'health'
  )[];
  sourceMeta: {
    sourceName: string;
    lastVerified: string;
    status: 'verified' | 'review_needed';
    note?: string;
  };
  applicationSteps: BilingualText[];
  formFields: SchemeFormField[];
  deadlineNote?: BilingualText;
  deadlineDate?: string; // ISO date ONLY when verified fixed deadline exists
  departmentInfo: {
    department: BilingualText;
    serviceToRequest: BilingualText;
    whereToGo: BilingualText[];
  };
}

export type EligibilityStatus = 'verified' | 'potential' | 'not_eligible';

export interface EligibilityEvaluation {
  schemeId: string;
  status: EligibilityStatus;
  score: number;
  matchedReasons: BilingualText[];
  missingChecks: BilingualText[];
  failedReasons: BilingualText[];
}

export type ApplicationStatus =
  | 'Draft'
  | 'In Progress'
  | 'Submitted'
  | 'Under Verification'
  | 'Approved'
  | 'Rejected'
  | 'Not Started'
  | 'Documents Pending'
  | 'Ready for Submission'
  | 'Under Review';

export interface ApplicationTimelineStage {
  id: string;
  title: string;
  description: string;
  status: 'completed' | 'current' | 'pending';
  date?: string;
}

export interface UserApplication {
  id: string;
  schemeId: string;
  status: ApplicationStatus;
  referenceNumber?: string;
  submittedDate?: string;
  formValues: Record<string, string>;
  completedFieldIds: string[];
  pendingFieldIds: string[];
  documentStatus: Record<string, 'available' | 'missing' | 'uploaded'>;
  uploadedFiles: Record<string, { name: string; sizeKB: number; uploadedAt: string }>;
  attachedVaultDocIds?: string[];
  timeline?: ApplicationTimelineStage[];
  progressPercent: number;
  startedAt: string;
  updatedAt: string;
  notes?: string;
}

export type VaultDocCategory =
  | 'Aadhaar Card'
  | 'PAN Card'
  | 'Income Certificate'
  | 'Caste Certificate'
  | 'Domicile Certificate'
  | 'Ration Card'
  | 'Educational Certificate'
  | 'Bank Passbook'
  | 'Disability Certificate'
  | 'Other Supporting Document';

export interface VaultDocument {
  id: string;
  name: string;
  category: VaultDocCategory;
  fileType: string;
  sizeKB: number;
  uploadedAt: string;
  status: 'Saved' | 'Required' | 'Submitted (User-Recorded)';
  linkedSchemeIds: string[];
  previewUrl?: string; // Data URL for small images (stored privately per user)
  consentGiven: boolean;
}

export interface AgentTraceEntry {
  agent:
    | 'Central Orchestrator'
    | 'Citizen Intake Agent'
    | 'Scheme Discovery Agent'
    | 'Eligibility Verification Agent'
    | 'Document Assistance Agent'
    | 'Application Tracking Agent';
  action: string;
  timestamp: string;
  source?: string;
  detail?: string;
}

export interface ChatRichContent {
  type:
    | 'schemes'
    | 'checklist'
    | 'form_assistant'
    | 'tracker'
    | 'office'
    | 'history'
    | 'caste_certificate'
    | 'deadlines';
  schemeIds?: string[];
  activeSchemeId?: string;
  currentFieldIndex?: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  richContent?: ChatRichContent;
  agentTrace?: AgentTraceEntry[];
  citations?: {
    title: string;
    url: string;
    lastVerified: string;
    status: 'verified' | 'review_needed';
  }[];
  quickReplies?: string[];
  clarificationNeeded?: boolean;
  usedMemoryNote?: string;
  actionSchemeId?: string; // Shows interactive scheme action buttons
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
  activeContextSchemeId?: string;
}

export interface NotificationItem {
  id: string;
  type: 'deadline' | 'document' | 'incomplete_form' | 'reminder';
  title: BilingualText;
  description: BilingualText;
  date: string;
  read: boolean;
  actionLabel: BilingualText;
  actionSection: NavSection;
  schemeId?: string;
}
