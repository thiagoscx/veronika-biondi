import {
  Pillar,
  SequenceType,
  PlanStatus,
  StoryRole,
  InteractionType,
  AwarenessLevel,
  LibraryCategory,
} from "@/types/storyPlan";

export function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year}`;
}

export function formatDateTime(dateStr: string, timeStr?: string): string {
  if (!timeStr) return formatDate(dateStr);
  return `${formatDate(dateStr)} às ${timeStr}`;
}

// --- Pillar ---
export const PILLAR_LABELS: Record<Pillar, string> = {
  atendimento: "Atendimento",
  resultados: "Resultados",
  lifestyle: "Lifestyle",
};

export const PILLAR_COLORS: Record<Pillar, string> = {
  atendimento: "bg-blue-100 text-blue-800",
  resultados: "bg-emerald-100 text-emerald-800",
  lifestyle: "bg-purple-100 text-purple-800",
};

// --- SequenceType ---
export const SEQUENCE_TYPE_LABELS: Record<SequenceType, string> = {
  cronologia_intencional: "Cronologia",
  agendamento: "Agendamento",
  autoridade: "Autoridade",
  engajamento: "Engajamento",
  bastidor: "Bastidor",
  conexao: "Conexão",
};

export const SEQUENCE_TYPE_COLORS: Record<SequenceType, string> = {
  cronologia_intencional: "bg-cyan-100 text-cyan-800",
  agendamento: "bg-red-100 text-red-800",
  autoridade: "bg-indigo-100 text-indigo-800",
  engajamento: "bg-orange-100 text-orange-800",
  bastidor: "bg-amber-100 text-amber-800",
  conexao: "bg-pink-100 text-pink-800",
};

// --- PlanStatus ---
export const STATUS_LABELS: Record<PlanStatus, string> = {
  planejado: "Planejado",
  gravando: "Gravando",
  revisao: "Em revisão",
  postado: "Postado",
  cancelado: "Cancelado",
};

export const STATUS_COLORS: Record<PlanStatus, string> = {
  planejado: "bg-gray-100 text-gray-700",
  gravando: "bg-yellow-100 text-yellow-800",
  revisao: "bg-blue-100 text-blue-800",
  postado: "bg-green-100 text-green-800",
  cancelado: "bg-red-100 text-red-700",
};

// --- StoryRole ---
export const ROLE_LABELS: Record<StoryRole, string> = {
  gancho: "Gancho",
  contexto: "Contexto",
  historia: "História",
  semelhanca: "Semelhança",
  autoridade: "Autoridade",
  resultado: "Resultado",
  prova_social: "Prova Social",
  escassez: "Escassez",
  cta: "CTA",
  engajamento: "Engajamento",
  bastidor: "Bastidor",
  lifestyle: "Lifestyle",
};

export const ROLE_COLORS: Record<StoryRole, string> = {
  gancho: "bg-red-100 text-red-800",
  contexto: "bg-gray-100 text-gray-700",
  historia: "bg-blue-100 text-blue-800",
  semelhanca: "bg-purple-100 text-purple-800",
  autoridade: "bg-indigo-100 text-indigo-800",
  resultado: "bg-emerald-100 text-emerald-800",
  prova_social: "bg-teal-100 text-teal-800",
  escassez: "bg-orange-100 text-orange-800",
  cta: "bg-rose-100 text-rose-800",
  engajamento: "bg-yellow-100 text-yellow-800",
  bastidor: "bg-amber-100 text-amber-800",
  lifestyle: "bg-pink-100 text-pink-800",
};

// --- InteractionType ---
export const INTERACTION_LABELS: Record<InteractionType, string> = {
  nenhum: "Nenhum",
  enquete: "Enquete",
  caixinha: "Caixinha",
  termometro: "Termômetro",
  emoji_slider: "Emoji Slider",
};

// --- AwarenessLevel ---
export const AWARENESS_LABELS: Record<AwarenessLevel, string> = {
  desconhece_problema: "Desconhece o problema",
  reconhece_problema: "Reconhece o problema",
  considera_solucao: "Considera a solução",
  pronto_para_comprar: "Pronto para comprar",
};

// --- LibraryCategory ---
export const LIBRARY_CATEGORY_LABELS: Record<LibraryCategory, string> = {
  conexao: "Conexão",
  lifestyle: "Lifestyle",
  atendimento: "Atendimento",
  bastidor: "Bastidor",
  autoridade: "Autoridade",
  prova_social: "Prova Social",
  resultados: "Resultados",
  agendamento: "Agendamento",
  engajamento: "Engajamento",
  dia_comum: "Dia Comum",
};

export const LIBRARY_CATEGORY_COLORS: Record<LibraryCategory, string> = {
  conexao: "bg-pink-100 text-pink-800",
  lifestyle: "bg-purple-100 text-purple-800",
  atendimento: "bg-blue-100 text-blue-800",
  bastidor: "bg-amber-100 text-amber-800",
  autoridade: "bg-indigo-100 text-indigo-800",
  prova_social: "bg-teal-100 text-teal-800",
  resultados: "bg-emerald-100 text-emerald-800",
  agendamento: "bg-red-100 text-red-800",
  engajamento: "bg-orange-100 text-orange-800",
  dia_comum: "bg-gray-100 text-gray-700",
};
