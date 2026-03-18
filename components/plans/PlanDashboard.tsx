"use client";

import { useState, useMemo } from "react";
import { StoryPlan, PlanStatus, Pillar, SequenceType } from "@/types/storyPlan";
import { PlanCard } from "./PlanCard";
import { PlanFilters } from "./PlanFilters";
import { CalendarView } from "./CalendarView";
import { EmptyState } from "@/components/ui/EmptyState";

type ViewMode = "lista" | "mes" | "semana" | "dia";

interface PlanDashboardProps {
  plans: StoryPlan[];
}

const VIEW_OPTIONS: { value: ViewMode; label: string }[] = [
  { value: "lista", label: "Lista" },
  { value: "mes", label: "Mês" },
  { value: "semana", label: "Semana" },
  { value: "dia", label: "Dia" },
];

export function PlanDashboard({ plans }: PlanDashboardProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("lista");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedPillar, setSelectedPillar] = useState("");
  const [selectedSequenceType, setSelectedSequenceType] = useState("");

  const filtered = useMemo(() => {
    return plans.filter((p) => {
      if (selectedStatus && p.status !== (selectedStatus as PlanStatus)) return false;
      if (selectedPillar && p.pillar !== (selectedPillar as Pillar)) return false;
      if (selectedSequenceType && p.sequenceType !== (selectedSequenceType as SequenceType)) return false;
      return true;
    });
  }, [plans, selectedStatus, selectedPillar, selectedSequenceType]);

  const isCalendar = viewMode !== "lista";

  return (
    <div>
      {/* View toggle */}
      <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5 mb-4 w-fit">
        {VIEW_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setViewMode(opt.value)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
              viewMode === opt.value
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-400 hover:text-gray-600"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Filters — only in list view */}
      {!isCalendar && (
        <div className="mb-5">
          <PlanFilters
            selectedStatus={selectedStatus}
            selectedPillar={selectedPillar}
            selectedSequenceType={selectedSequenceType}
            onStatusChange={setSelectedStatus}
            onPillarChange={setSelectedPillar}
            onSequenceTypeChange={setSelectedSequenceType}
          />
        </div>
      )}

      {/* Content */}
      {isCalendar ? (
        <div className="bg-white rounded-xl border border-gray-100 p-3 sm:p-4">
          <CalendarView
            plans={plans}
            view={viewMode as "mes" | "semana" | "dia"}
          />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Nenhum plano encontrado"
          description="Ajuste os filtros para ver mais resultados."
        />
      ) : (
        <>
          <p className="text-xs text-gray-400 mb-4">
            {filtered.length} {filtered.length === 1 ? "plano" : "planos"}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filtered.map((plan) => (
              <PlanCard key={plan.id} plan={plan} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
