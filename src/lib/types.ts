export interface Persona {
  id: string;
  name: string;
  avatar: string;
  personality: string;
  speakingStyle: string;
  background: string;
  values: string;
  quirks: string;
  creationMethod: 'manual' | 'distill' | 'historical';
  distillationSource?: string | null;
  historicalFigureName?: string | null;
  customInstructions?: string | null;
  createdAt: number;
}

export interface Reaction {
  personaId: string;
  personaName: string;
  personaAvatar: string;
  resonated: boolean;
  comment: string;
}

export interface Post {
  id: string;
  content: string;
  timestamp: number;
  reactions: Reaction[];
}

export interface AppData {
  personas: Persona[];
  posts: Post[];
}

export interface DistillResult {
  suggestedName: string;
  personality: string;
  speakingStyle: string;
  background: string;
  values: string;
  quirks: string;
}

export type DelayMode = 'instant' | 'fast' | 'natural';
