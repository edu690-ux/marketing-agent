import { ContentFormatId, QAReport, TaskBrief } from './agent';

export interface PollOption {
  id: string;
  text: string;
  votesPercent?: number;
  votesCount?: number;
}

export interface CardNewsSlide {
  slideIndex: number;
  title: string;
  caption: string;
  imagePrompt: string;
  imageUrl?: string;
}

export interface CopyVariant {
  id: string;
  typeName: string; // '팩트/수치형' | '감성/공감형' | '밈/댓글유도형'
  badge: string;
  headline: string;
  bodyText: string;
  hashtags: string[];
  framework: 'PAS' | 'BAB' | 'AIDA';
}

export interface YouTubePostData {
  format: ContentFormatId;
  channelName: string;
  channelHandle: string;
  channelAvatar: string;
  verified: boolean;
  publishedAt: string;
  
  // Content
  headline: string;
  bodyText: string;
  hashtags: string[];
  copyStyle?: string;
  
  // Specific widgets
  pollOptions?: PollOption[];
  cardSlides?: CardNewsSlide[];
  primaryImageUrl?: string;
  primaryImagePrompt?: string;
  
  // Interactions
  likesCount: number;
  dislikesCount: number;
  commentsCount: number;
  userLiked?: boolean;
  userVotedOptionId?: string;
  
  // Variants
  copyVariants?: CopyVariant[];
  selectedVariantId?: string;
  pinnedComment?: string;
  
  // Metadata & Generation info
  taskBrief?: TaskBrief;
  qaReport?: QAReport;
  usedImageModel?: string;
}
