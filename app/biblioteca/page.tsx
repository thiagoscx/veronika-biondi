import { getLibraryCards } from "@/lib/storyPlans";
import { Badge } from "@/components/ui/Badge";
import { AppHeader } from "@/components/ui/AppHeader";
import { BottomNav } from "@/components/ui/BottomNav";
import {
  LIBRARY_CATEGORY_LABELS,
  LIBRARY_CATEGORY_COLORS,
} from "@/lib/utils";

export const metadata = {
  title: "Biblioteca Estratégica | Marketizo",
};

export default async function BibliotecaPage() {
  const cards = await getLibraryCards();

  return (
    <div className="min-h-screen bg-gray-50 pb-20 sm:pb-0">
      <AppHeader
        backHref="/dashboard"
        title="Biblioteca"
        subtitle="Estruturas de sequências"
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {cards.map((card) => (
            <article key={card.id} className="bg-white rounded-xl border border-gray-100 p-4 hover:border-gray-200 transition-all duration-150">
              <div className="flex items-center gap-2 mb-2.5">
                <Badge
                  label={LIBRARY_CATEGORY_LABELS[card.category]}
                  colorClass={LIBRARY_CATEGORY_COLORS[card.category]}
                />
              </div>

              <h3 className="text-sm font-semibold text-gray-900 mb-1">{card.title}</h3>
              <p className="text-xs text-gray-500 mb-3 line-clamp-2">{card.description}</p>

              <div className="mb-3">
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide mb-1.5">Estrutura</p>
                <ol className="space-y-1">
                  {card.structure.map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="flex-shrink-0 text-[11px] font-semibold text-gray-400 mt-px">{i + 1}.</span>
                      <span className="text-xs text-gray-600">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {card.tips.length > 0 && (
                <div className="border-t border-gray-50 pt-2.5">
                  <ul className="space-y-1">
                    {card.tips.slice(0, 2).map((tip, i) => (
                      <li key={i} className="text-xs text-gray-400">
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          ))}
        </div>
      </main>

      <BottomNav active="biblioteca" />
    </div>
  );
}
