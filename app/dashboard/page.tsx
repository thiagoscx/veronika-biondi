export const dynamic = "force-dynamic";

import Link from "next/link";
import { getStoryPlans, getActiveClientConfig } from "@/lib/storyPlans";
import { PlanDashboard } from "@/components/plans/PlanDashboard";
import { AppHeader } from "@/components/ui/AppHeader";
import { BottomNav } from "@/components/ui/BottomNav";

export async function generateMetadata() {
  const client = await getActiveClientConfig();
  return { title: `Planos de Stories | ${client.name}` };
}

export default async function DashboardPage() {
  const [plans, client] = await Promise.all([getStoryPlans(), getActiveClientConfig()]);

  return (
    <div className="min-h-screen bg-gray-50 pb-20 sm:pb-0">
      <AppHeader
        backHref="/"
        title="Planos de Stories"
        subtitle={client.name}
        right={
          <>
            <Link
              href="/biblioteca"
              className="text-xs text-white/60 hover:text-white font-medium transition-colors hidden sm:block"
            >
              Biblioteca
            </Link>
            <span className="text-[11px] text-white/30 hidden sm:block">
              {plans.length} planos
            </span>
          </>
        }
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8">
        <PlanDashboard plans={plans} />
      </main>

      <BottomNav active="planos" />
    </div>
  );
}
