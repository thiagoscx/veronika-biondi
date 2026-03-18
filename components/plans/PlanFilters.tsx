"use client";

import { PlanStatus, Pillar, SequenceType } from "@/types/storyPlan";
import {
  STATUS_LABELS,
  PILLAR_LABELS,
  SEQUENCE_TYPE_LABELS,
} from "@/lib/utils";

interface PlanFiltersProps {
  selectedStatus: string;
  selectedPillar: string;
  selectedSequenceType: string;
  onStatusChange: (v: string) => void;
  onPillarChange: (v: string) => void;
  onSequenceTypeChange: (v: string) => void;
}

const STATUS_OPTIONS: PlanStatus[] = ["planejado", "gravando", "revisao", "postado", "cancelado"];
const PILLAR_OPTIONS: Pillar[] = ["atendimento", "resultados", "lifestyle"];
const SEQUENCE_OPTIONS: SequenceType[] = [
  "cronologia_intencional",
  "agendamento",
  "autoridade",
  "engajamento",
  "bastidor",
  "conexao",
];

const STATUS_ACTIVE: Record<PlanStatus, string> = {
  planejado: "bg-gray-800 text-white border-gray-800",
  gravando: "bg-yellow-500 text-white border-yellow-500",
  revisao: "bg-blue-600 text-white border-blue-600",
  postado: "bg-green-600 text-white border-green-600",
  cancelado: "bg-red-600 text-white border-red-600",
};

const PILLAR_ACTIVE: Record<Pillar, string> = {
  atendimento: "bg-blue-600 text-white border-blue-600",
  resultados: "bg-emerald-600 text-white border-emerald-600",
  lifestyle: "bg-purple-600 text-white border-purple-600",
};

const SEQUENCE_ACTIVE: Record<SequenceType, string> = {
  cronologia_intencional: "bg-cyan-600 text-white border-cyan-600",
  agendamento: "bg-red-600 text-white border-red-600",
  autoridade: "bg-indigo-600 text-white border-indigo-600",
  engajamento: "bg-orange-500 text-white border-orange-500",
  bastidor: "bg-amber-500 text-white border-amber-500",
  conexao: "bg-pink-600 text-white border-pink-600",
};

export function PlanFilters({
  selectedStatus,
  selectedPillar,
  selectedSequenceType,
  onStatusChange,
  onPillarChange,
  onSequenceTypeChange,
}: PlanFiltersProps) {
  const hasFilter = selectedStatus || selectedPillar || selectedSequenceType;

  function pillClass(active: boolean, activeClass: string) {
    return `flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-all border ${
      active ? activeClass : "bg-white text-gray-500 border-gray-200 hover:border-gray-300 hover:text-gray-700"
    }`;
  }

  return (
    <div className="flex flex-col gap-2">
      {/* Row 1: Status */}
      <div
        className="flex gap-1.5 overflow-x-auto pb-0.5"
        style={{ scrollbarWidth: "none" }}
      >
        {STATUS_OPTIONS.map((opt) => {
          const active = selectedStatus === opt;
          return (
            <button
              key={opt}
              onClick={() => onStatusChange(active ? "" : opt)}
              className={pillClass(active, STATUS_ACTIVE[opt])}
            >
              {STATUS_LABELS[opt]}
            </button>
          );
        })}
      </div>

      {/* Row 2: Pilar + Tipo */}
      <div
        className="flex gap-1.5 overflow-x-auto pb-0.5"
        style={{ scrollbarWidth: "none" }}
      >
        {PILLAR_OPTIONS.map((opt) => {
          const active = selectedPillar === opt;
          return (
            <button
              key={opt}
              onClick={() => onPillarChange(active ? "" : opt)}
              className={pillClass(active, PILLAR_ACTIVE[opt])}
            >
              {PILLAR_LABELS[opt]}
            </button>
          );
        })}
        <span className="flex-shrink-0 w-px bg-gray-200 self-stretch mx-1" />
        {SEQUENCE_OPTIONS.map((opt) => {
          const active = selectedSequenceType === opt;
          return (
            <button
              key={opt}
              onClick={() => onSequenceTypeChange(active ? "" : opt)}
              className={pillClass(active, SEQUENCE_ACTIVE[opt])}
            >
              {SEQUENCE_TYPE_LABELS[opt]}
            </button>
          );
        })}
        {hasFilter && (
          <button
            onClick={() => {
              onStatusChange("");
              onPillarChange("");
              onSequenceTypeChange("");
            }}
            className="flex-shrink-0 px-3 py-1 text-xs text-gray-400 hover:text-gray-600 transition-colors ml-1"
          >
            Limpar
          </button>
        )}
      </div>
    </div>
  );
}
