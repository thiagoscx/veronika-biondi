import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { getActiveClientConfig } from "@/lib/storyPlans";

export default async function Home() {
  const client = await getActiveClientConfig();

  return (
    <main className="min-h-screen flex flex-col">
      {/* Nav */}
      <nav className="bg-mkz-navy px-4 sm:px-6 py-3 flex items-center justify-between">
        <Logo variant="light" className="text-xl" />
        <span className="text-xs text-white/40 font-medium">
          {client.name}
        </span>
      </nav>

      {/* Hero — compact */}
      <div className="bg-mkz-navy px-4 sm:px-6 pt-8 pb-10 text-center">
        <h1 className="text-2xl sm:text-3xl font-black text-white mb-1 leading-tight">
          Olá, {client.name.replace("Dra. ", "Dra.\u00A0")}
        </h1>
        <p className="text-sm text-white/40">
          Seus entregáveis digitais
        </p>
      </div>

      {/* Deliverables */}
      <div className="flex-1 bg-gray-50 px-4 sm:px-6 -mt-5">
        <div className="max-w-lg mx-auto w-full">
          <Link
            href="/dashboard"
            className="group flex items-center justify-between gap-4 bg-white rounded-2xl p-5 border border-gray-200 hover:border-red-200 hover:shadow-md transition-all active:scale-[0.98] shadow-sm"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "#E80000" }}>
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  Calendário de Stories
                </p>
                <p className="text-xs text-gray-400 mt-0.5">Roteiros prontos para gravar</p>
              </div>
            </div>
            <svg className="w-4 h-4 text-gray-300 group-hover:text-red-400 transition-colors flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-mkz-navy py-4 px-4 flex items-center justify-center">
        <Logo variant="light" className="text-sm opacity-40" />
      </footer>
    </main>
  );
}
