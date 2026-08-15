export type ContentFormatId = 'single_product' | 'card_news' | 'ab_poll' | 'engagement_qa';

export interface ContentFormatOption {
  id: ContentFormatId;
  title: string;
  badge: string;
  subtitle: string;
  icon: string;
  description: string;
  recommendedAspect: '1:1' | '16:9' | '9:16';
  examples: string[];
}

export type AgentRole = 'director' | 'content_manager' | 'qa_inspector';

export interface AgentThinkingStep {
  id: string;
  agent: AgentRole;
  agentName: string;
  title: string;
  detail?: string;
  timestamp: string;
  status: 'running' | 'completed' | 'rejected' | 'revised';
}

export type TargetKPI = 'ctr_reach' | 'engagement_comments' | 'conversion_sales';

export interface DirectorQuestion {
  id: string;
  question: string;
  purpose: string;
  suggestedAnswers: string[];
  kpiCategory?: TargetKPI;
  visionContextNote?: string;
}

export type QAStrictnessLevel = 'strict' | 'balanced' | 'relaxed';

export interface QADiffChange {
  before: string;
  after: string;
  reason: string;
}

export interface QADimensionScores {
  legalCompliance: number;   // 0 ~ 100
  brandIdentity: number;     // 0 ~ 100
  factGrounding: number;     // 0 ~ 100
  youtubeSafety: number;     // 0 ~ 100
}

export interface QAReport {
  status: 'PASS' | 'REJECT';
  compliancePassed: boolean;
  forbiddenWordsFound: string[];
  toneScore: number; // 0 ~ 100
  strictnessLevel?: QAStrictnessLevel;
  dimensionScores?: QADimensionScores;
  diffChanges?: QADiffChange[];
  visualPromptSafe?: boolean;
  reviewComments: string;
  originalDraft?: string;
  revisedDraft?: string;
}

export interface TaskBrief {
  title: string;
  targetAudience: string;
  coreUSP: string;
  keyVisualConcept: string;
  selectedFormat: ContentFormatId;
  targetKPI?: TargetKPI;
  appliedBenchmarkTemplate?: string;
  additionalNotes: string;
  copyStyle?: string;
}

export interface DirectorChatMessage {
  id: string;
  sender: 'director' | 'user';
  text: string;
  timestamp: string;
  suggestedChips?: string[];
  isPlanSummary?: boolean;
}

export interface AgreedCampaignPlan {
  title: string;
  targetAudience: string;
  coreUSP: string;
  copyStyle: string;
  visualVibe: string;
  kpiGoal?: string;
}

