import Link from "next/link";
import { StoryPlan, Pillar } from "@/types/storyPlan";
import { Badge } from "@/components/ui/Badge";
import {
  PILLAR_LABELS,
  PILLAR_COLORS,
  SEQUENCE_TYPE_LABELS,
  SEQUENCE_TYPE_COLORS,
  STATUS_LABELS,
  STATUS_COLORS,
} from "@/lib/utils";

interface PlanCardProps {
  plan: StoryPlan;
}

const PILLAR_ACCENT: Record<Pillar, string> = {
  atendimento: "border-l-blue-500",
  resultados: "border-l-emerald-500",
  lifestyle: "border-l-purple-500",
};

function formatShortDate(dateStr: string, time?: string) {
  const d = new Date(dateStr + "T00:00:00");
  const day = d.getDate();
  const month = d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");
  const timeStr = time ? ` · ${time}` : "";
  return `${day} ${month}${timeStr}`;
}

export function PlanCard({ plan }: PlanCardProps) {
  return (
    <Link href={`/dashboard/${plan.id}`} className="block group">
      <article className={`bg-white rounded-xl border border-gray-100 border-l-[3px] ${PILLAR_ACCENT[plan.pillar]} p-4 hover:shadow-md hover:border-gray-200 transition-all duration-200 h-full flex flex-col active:scale-[0.98]`}>
        {/* Top row: date + status */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] text-gray-400 font-medium">
            {formatShortDate(plan.date, plan.time)}
          </span>
          <Badge
            label={STATUS_LABELS[plan.status]}
            colorClass={STATUS_COLORS[plan.status]}
          />
        </div>

        {/* Title */}
        <h3 className="text-sm font-semibold text-gray-900 leading-snug mb-2.5 group-hover:text-mkz-navy transition-colors">
          {plan.title}
        </h3>

        {/* Badges — compact */}
        <div className="flex items-center justify-between mt-auto">
          <div className="flex flex-wrap gap-1">
            <Badge
              label={PILLAR_LABELS[plan.pillar]}
              colorClass={PILLAR_COLORS[plan.pillar]}
            />
            <Badge
              label={SEQUENCE_TYPE_LABELS[plan.sequenceType]}
              colorClass={SEQUENCE_TYPE_COLORS[plan.sequenceType]}
            />
          </div>
          <span className="text-[11px] text-gray-400">
            {plan.steps.length} stories
          </span>
        </div>
      </article>
    </Link>
  );
}
