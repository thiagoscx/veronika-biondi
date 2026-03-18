import { StoryStep } from "@/types/storyPlan";
import { Badge } from "@/components/ui/Badge";
import { ROLE_LABELS, ROLE_COLORS, INTERACTION_LABELS } from "@/lib/utils";

interface StoryStepCardProps {
  step: StoryStep;
}

export function StoryStepCard({ step }: StoryStepCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="flex-shrink-0 w-8 h-8 text-white rounded-full flex items-center justify-center text-sm font-bold" style={{ backgroundColor: "#0C1232" }}>
          {step.order}
        </div>
        <div className="flex-1 flex items-center gap-2 flex-wrap">
          <Badge label={ROLE_LABELS[step.role]} colorClass={ROLE_COLORS[step.role]} />
          {step.durationHint && (
            <span className="text-xs text-gray-400">{step.durationHint}</span>
          )}
        </div>
      </div>

      {/* Objective */}
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Objetivo</p>
      <p className="text-sm text-gray-700 mb-4">{step.objective}</p>

      {/* Script */}
      <div className="bg-gray-50 rounded-lg p-3 mb-3">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Sugestão de fala</p>
        <p className="text-sm text-gray-800 italic">&ldquo;{step.suggestedScript}&rdquo;</p>
      </div>

      {/* On-screen text */}
      {step.onScreenText && (
        <div className="rounded-lg p-3 mb-3" style={{ background: "rgba(12,18,50,0.05)" }}>
          <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: "#0C1232" }}>Texto na tela</p>
          <p className="text-sm font-medium text-mkz-navy">&ldquo;{step.onScreenText}&rdquo;</p>
        </div>
      )}

      {/* Visual direction */}
      {step.visualDirection && (
        <div className="mb-3">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Como gravar</p>
          <p className="text-sm text-gray-600">{step.visualDirection}</p>
        </div>
      )}

      {/* Interaction */}
      {step.interactionType && step.interactionType !== "nenhum" && (
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Interação:</span>
          <Badge
            label={INTERACTION_LABELS[step.interactionType]}
            colorClass="bg-yellow-100 text-yellow-800"
          />
        </div>
      )}

      {/* CTA */}
      {step.cta && (
        <div className="border-t border-gray-100 pt-3 mt-3">
          <p className="text-xs font-semibold text-rose-500 uppercase tracking-wide mb-1">CTA</p>
          <p className="text-sm text-rose-700">{step.cta}</p>
        </div>
      )}
    </div>
  );
}
