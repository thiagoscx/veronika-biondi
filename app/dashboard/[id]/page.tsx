import { notFound } from "next/navigation";
import { getStoryPlanById } from "@/lib/storyPlans";
import { Badge } from "@/components/ui/Badge";
import { AppHeader } from "@/components/ui/AppHeader";
import { StoryStepCard } from "@/components/plans/StoryStepCard";
import { RevisionForm } from "@/components/plans/RevisionForm";
import {
  formatDateTime,
  PILLAR_LABELS,
  PILLAR_COLORS,
  SEQUENCE_TYPE_LABELS,
  SEQUENCE_TYPE_COLORS,
  STATUS_LABELS,
  STATUS_COLORS,
  AWARENESS_LABELS,
} from "@/lib/utils";

export async function generateMetadata({ params }: { params: { id: string } }) {
  const plan = await getStoryPlanById(params.id);
  if (!plan) return { title: "Plano não encontrado" };
  return { title: `${plan.title} | Marketizo` };
}

export default async function PlanDetailPage({ params }: { params: { id: string } }) {
  const plan = await getStoryPlanById(params.id);
  if (!plan) notFound();

  const checklistItems = [
    { key: "scriptRead", label: "Roteiro lido" },
    { key: "recorded", label: "Gravado" },
    { key: "reviewed", label: "Revisado" },
    { key: "posted", label: "Postado" },
    { key: "directFollowUp", label: "Respondeu directs" },
  ] as const;

  const completedCount = checklistItems.filter(
    (item) => plan.checklist[item.key]
  ).length;

  return (
    <div className="min-h-screen bg-gray-50">
      <AppHeader
        backHref="/dashboard"
        title={plan.title}
        subtitle={plan.client}
        maxWidth="4xl"
        right={
          <Badge label={STATUS_LABELS[plan.status]} colorClass={STATUS_COLORS[plan.status]} />
        }
      />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-6">

        {/* A. Plan header */}
        <section>
          <div className="flex flex-wrap gap-1.5 mb-3">
            <Badge label={PILLAR_LABELS[plan.pillar]} colorClass={PILLAR_COLORS[plan.pillar]} />
            <Badge label={SEQUENCE_TYPE_LABELS[plan.sequenceType]} colorClass={SEQUENCE_TYPE_COLORS[plan.sequenceType]} />
            {plan.awarenessLevel && (
              <Badge label={AWARENESS_LABELS[plan.awarenessLevel]} colorClass="bg-gray-100 text-gray-600" />
            )}
          </div>

          <p className="text-[11px] text-gray-400 mb-1">{formatDateTime(plan.date, plan.time)}</p>
          <h2 className="text-lg font-bold text-gray-900 mb-0.5">{plan.title}</h2>
          <p className="text-sm text-gray-500">{plan.theme}</p>
        </section>

        {/* Strategic goal */}
        <div className="bg-mkz-navy rounded-xl p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide mb-1" style={{ color: "#E80000" }}>Objetivo estratégico</p>
          <p className="text-sm text-white/90 leading-relaxed">{plan.strategicGoal}</p>
        </div>

        {/* B. Summary */}
        <section>
          <p className="text-sm text-gray-600 leading-relaxed">{plan.summary}</p>
        </section>

        {/* C. Story sequence */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-900">
              Sequência de stories
            </h2>
            <span className="text-[11px] text-gray-400">{plan.steps.length} stories</span>
          </div>
          <div className="space-y-3">
            {plan.steps.map((step) => (
              <StoryStepCard key={step.id} step={step} />
            ))}
          </div>
        </section>

        {/* D. Filming tips */}
        {plan.filmingTips.length > 0 && (
          <section>
            <h2 className="text-sm font-semibold text-gray-900 mb-3">Dicas de gravação</h2>
            <div className="space-y-2">
              {plan.filmingTips.map((tip, i) => (
                <div key={i} className="flex items-start gap-3 text-sm text-gray-600">
                  <span className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold text-white mt-0.5" style={{ backgroundColor: "#E80000" }}>
                    {i + 1}
                  </span>
                  <p>{tip}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* E. AI Revision */}
        <section>
          <RevisionForm planId={plan.id} />
        </section>

        {/* F. Checklist */}
        <section className="pb-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-900">Checklist</h2>
            <span className="text-[11px] text-gray-400">{completedCount}/{checklistItems.length}</span>
          </div>
          <div className="space-y-2.5">
            {checklistItems.map((item) => {
              const done = plan.checklist[item.key];
              return (
                <div key={item.key} className="flex items-center gap-3">
                  <div className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 ${done ? "bg-green-500" : "border border-gray-300"}`}>
                    {done && (
                      <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <span className={`text-sm ${done ? "text-gray-400 line-through" : "text-gray-700"}`}>
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

      </main>
    </div>
  );
}
