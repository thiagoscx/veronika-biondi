"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface RevisionFormProps {
  planId: string;
}

type State = "idle" | "loading" | "success" | "error";

export function RevisionForm({ planId }: RevisionFormProps) {
  const [feedback, setFeedback] = useState("");
  const [state, setState] = useState<State>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!feedback.trim()) return;

    setState("loading");
    setErrorMsg("");

    try {
      const res = await fetch(`/api/plans/${planId}/revise`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ feedback }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Erro desconhecido");
      }

      setState("success");
      setFeedback("");
      // Recarrega os dados do servidor
      router.refresh();
    } catch (err) {
      setState("error");
      setErrorMsg(err instanceof Error ? err.message : "Erro ao revisar o plano");
    }
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
      <h2 className="text-base font-semibold text-gray-900 mb-1">Pedir revisão do roteiro</h2>
      <p className="text-xs text-gray-400 mb-4">
        Descreve o que gostarias de mudar — a IA vai adaptar o plano completo para ti.
      </p>

      {state === "success" ? (
        <div className="rounded-lg bg-green-50 border border-green-100 p-4 text-sm text-green-800 font-medium">
          Roteiro revisado com sucesso. As alterações já estão aplicadas acima.
        </div>
      ) : state === "loading" ? (
        <div className="rounded-lg bg-blue-50 border border-blue-100 p-5 flex items-center gap-3">
          <div className="w-5 h-5 rounded-full border-2 border-blue-400 border-t-transparent animate-spin flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-blue-900">Revisando o roteiro...</p>
            <p className="text-xs text-blue-600 mt-0.5">A IA está adaptando cada story ao teu pedido. Aguarda alguns instantes.</p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Ex: Quero focar mais no resultado emocional e menos no técnico. Incluir uma pergunta para engajar no penúltimo story."
            rows={3}
            className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-mkz-navy focus:border-transparent resize-none"
          />

          {state === "error" && (
            <p className="text-xs text-red-600">{errorMsg}</p>
          )}

          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-400">
              Podes pedir quantas revisões quiseres.
            </p>
            <button
              type="submit"
              disabled={!feedback.trim()}
              className="px-5 py-2 rounded-lg text-sm font-semibold text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ backgroundColor: "#0C1232" }}
            >
              Pedir revisão
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
