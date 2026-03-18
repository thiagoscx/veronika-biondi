export type StoryRole =
  | "gancho"
  | "contexto"
  | "historia"
  | "semelhanca"
  | "autoridade"
  | "resultado"
  | "prova_social"
  | "escassez"
  | "cta"
  | "engajamento"
  | "bastidor"
  | "lifestyle";

export type InteractionType =
  | "nenhum"
  | "enquete"
  | "caixinha"
  | "termometro"
  | "emoji_slider";

export type Pillar = "atendimento" | "resultados" | "lifestyle";

export type SequenceType =
  | "cronologia_intencional"
  | "agendamento"
  | "autoridade"
  | "engajamento"
  | "bastidor"
  | "conexao";

export type PlanStatus = "planejado" | "gravando" | "revisao" | "postado" | "cancelado";

export type AwarenessLevel =
  | "desconhece_problema"
  | "reconhece_problema"
  | "considera_solucao"
  | "pronto_para_comprar";

export interface StoryStep {
  id: string;
  order: number;
  role: StoryRole;
  objective: string;
  suggestedScript: string;
  onScreenText?: string;
  visualDirection?: string;
  interactionType?: InteractionType;
  cta?: string;
  durationHint?: string;
}

export interface PlanChecklist {
  scriptRead: boolean;
  recorded: boolean;
  reviewed: boolean;
  posted: boolean;
  directFollowUp: boolean;
}

export interface StoryPlan {
  id: string;
  clientId: string;
  client: string;
  date: string;
  time?: string;
  title: string;
  theme: string;
  pillar: Pillar;
  strategicGoal: string;
  awarenessLevel?: AwarenessLevel;
  sequenceType: SequenceType;
  status: PlanStatus;
  summary: string;
  filmingTips: string[];
  checklist: PlanChecklist;
  steps: StoryStep[];
  createdAt?: string;
  updatedAt?: string;
}

export interface PlanFilters {
  client?: string;
  status?: PlanStatus;
  pillar?: Pillar;
  sequenceType?: SequenceType;
}

export type LibraryCategory =
  | "conexao"
  | "lifestyle"
  | "atendimento"
  | "bastidor"
  | "autoridade"
  | "prova_social"
  | "resultados"
  | "agendamento"
  | "engajamento"
  | "dia_comum";

export interface StrategicCard {
  id: string;
  clientId: string;
  category: LibraryCategory;
  title: string;
  description: string;
  when: string;
  structure: string[];
  tips: string[];
}
