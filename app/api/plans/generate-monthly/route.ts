/**
 * POST /api/plans/generate-monthly
 * Chamado pelo cron do EasyPanel no dia 25 de cada mês.
 * Busca Instagram, chama Gemini, salva os planos no SQLite.
 */
import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { dbInsertPlans } from "@/lib/db";
import { getActiveClientConfig, getActiveClientId } from "@/lib/storyPlans";
import { StoryPlan } from "@/types/storyPlan";
import fs from "fs";
import path from "path";

const MONTHS_PT = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];

const SEASONALITIES: Record<number, string[]> = {
  1: ["Verão","Ano Novo — renovação e metas"],
  2: ["Carnaval — autoestima e beleza","Verão reta final"],
  3: ["Dia Internacional da Mulher (8/3) — empoderamento feminino","Início do outono"],
  4: ["Páscoa — conexão e descanso","Outono — cuidados com pele seca"],
  5: ["Dia das Mães (2º domingo) — conteúdo emocional forte","Inverno se aproximando"],
  6: ["Dia dos Namorados (12/6)","Pleno inverno — bioestimuladores e hidratação"],
  7: ["Férias de julho","Pico do inverno — alta demanda por bioestimuladores"],
  8: ["Dia do Amigo (11/8)","Dia do Beijo (15/8) — lábios e harmonização","Inverno reta final"],
  9: ["Primavera — renovação e peeling","Beleza Beauty Fair — novidades do setor"],
  10: ["Outubro Rosa — autocuidado e saúde da mulher","Skin prep para o verão"],
  11: ["Black Friday — pacotes e urgência","Pré-verão — alta demanda"],
  12: ["Natal — presente para si mesma","Réveillon — urgência máxima","Verão chegando"],
};

function getTargetMonth() {
  const now = new Date();
  let month = now.getMonth() + 2;
  let year = now.getFullYear();
  if (month > 12) { month = 1; year++; }
  return { year, month, label: `${MONTHS_PT[month - 1]} ${year}` };
}

function getDates(year: number, month: number): string[] {
  const days: string[] = [];
  const daysCount = new Date(year, month, 0).getDate();
  for (let d = 1; d <= daysCount; d++) {
    const dow = new Date(year, month - 1, d).getDay();
    if (dow !== 0) {
      days.push(`${year}-${String(month).padStart(2,"0")}-${String(d).padStart(2,"0")}`);
    }
  }
  const step = Math.floor(days.length / 14);
  return days.filter((_, i) => i % step === 0).slice(0, 14);
}

async function fetchInstagramContext(): Promise<string> {
  const token = process.env.APIFY_API_TOKEN;
  if (!token) return "Contexto do Instagram não disponível.";
  try {
    // Trigger Apify run
    const runRes = await fetch(
      `https://api.apify.com/v2/acts/apify~instagram-profile-scraper/runs?token=${token}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usernames: ["nataliapotrich"], resultsLimit: 10 }),
      }
    );
    const runData = await runRes.json() as { data?: { id?: string } };
    const runId = runData?.data?.id;
    if (!runId) return "Erro ao iniciar scraping do Instagram.";

    // Aguardar conclusão (polling por até 60s)
    for (let i = 0; i < 12; i++) {
      await new Promise((r) => setTimeout(r, 5000));
      const statusRes = await fetch(`https://api.apify.com/v2/actor-runs/${runId}?token=${token}`);
      const statusData = await statusRes.json() as { data?: { status?: string; defaultDatasetId?: string } };
      const status = statusData?.data?.status;
      if (status === "SUCCEEDED") {
        const datasetId = statusData?.data?.defaultDatasetId;
        const itemsRes = await fetch(`https://api.apify.com/v2/datasets/${datasetId}/items?token=${token}&limit=1`);
        const items = await itemsRes.json() as Array<Record<string, unknown>>;
        if (!items.length) return "Nenhum dado retornado pelo Apify.";
        const profile = items[0];
        const posts = (profile.latestPosts ?? []) as Array<{ caption?: string; timestamp?: string }>;
        const postsSummary = posts.slice(0, 8).map((p, i) =>
          `Post ${i+1} (${p.timestamp?.slice(0,10) ?? "?"}): ${p.caption?.slice(0,250) ?? "(sem legenda)"}`
        ).join("\n\n");
        return `Bio: ${profile.biography ?? ""}\n\nÚltimos posts:\n${postsSummary}`;
      }
      if (status === "FAILED" || status === "ABORTED") break;
    }
    return "Timeout ao buscar Instagram.";
  } catch (err) {
    console.error("Apify error:", err);
    return "Erro ao buscar Instagram.";
  }
}

function getKnowledge(): string {
  try {
    return fs.readFileSync(path.join(process.cwd(), "docs", "knowledge.md"), "utf-8").slice(0, 4000);
  } catch { return ""; }
}

export async function POST(req: NextRequest) {
  // Autenticação
  const secret = process.env.GENERATE_API_SECRET;
  if (!secret) return NextResponse.json({ error: "GENERATE_API_SECRET não configurado" }, { status: 500 });
  if (req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const target = getTargetMonth();
  const dates = getDates(target.year, target.month);
  const seasonalities = (SEASONALITIES[target.month] ?? []).join(", ");

  const [instagramContext, config, knowledge] = await Promise.all([
    fetchInstagramContext(),
    getActiveClientConfig(),
    Promise.resolve(getKnowledge()),
  ]);

  const clientId = getActiveClientId();

  const prompt = `Você é o estrategista de conteúdo da Marketizo. Crie 14 planos de stories para ${config.name} para ${target.label}.

## Conhecimento estratégico
${knowledge}

## Cliente
- Especialidade: ${config.specialty}
- Tom: ${config.toneOfVoice.join(", ")}
- Notas: ${config.strategicNotes}

## Contexto Instagram atual
${instagramContext}

## Sazonalidades de ${target.label}
${seasonalities}

## Datas (use exatamente estas)
${dates.join(", ")}

## Estrutura de cada plano (JSON exato)
{
  "id": "np-${String(target.month).padStart(2,"0")}${String(target.year).slice(-2)}-01" (incrementar),
  "clientId": "${clientId}",
  "client": "${config.name}",
  "date": "YYYY-MM-DD",
  "time": "HH:MM",
  "title": "...",
  "theme": "...",
  "pillar": "atendimento"|"resultados"|"lifestyle",
  "sequenceType": "cronologia_intencional"|"agendamento"|"autoridade"|"engajamento"|"bastidor"|"conexao",
  "awarenessLevel": "desconhece_problema"|"reconhece_problema"|"considera_solucao"|"pronto_para_comprar",
  "strategicGoal": "...",
  "summary": "...",
  "steps": [{"id":"...","order":1,"role":"gancho"|"contexto"|"historia"|"semelhanca"|"autoridade"|"resultado"|"prova_social"|"escassez"|"cta"|"engajamento"|"bastidor"|"lifestyle","objective":"...","suggestedScript":"...","onScreenText":"...","visualDirection":"...","interactionType":"nenhum"|"enquete"|"caixinha"|"termometro"|"emoji_slider","cta":"...","durationHint":"15s"}],
  "filmingTips": ["..."],
  "checklist": {"scriptRead":false,"recorded":false,"reviewed":false,"posted":false,"directFollowUp":false},
  "status": "planejado"
}

REGRAS: use sempre "tu" (nunca "você"). Tom aforístico. Varie os tipos. Mínimo 2 de agendamento. Mínimo 2 de lifestyle. Conecte com sazonalidades e Instagram da cliente.

RETORNE APENAS o array JSON sem markdown.`;

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });

  const rawText = response.text ?? "";
  const jsonMatch = rawText.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    return NextResponse.json({ error: "Gemini não retornou JSON válido", raw: rawText.slice(0, 500) }, { status: 500 });
  }

  let plans: StoryPlan[];
  try {
    plans = JSON.parse(jsonMatch[0]);
  } catch {
    return NextResponse.json({ error: "JSON inválido na resposta da IA" }, { status: 500 });
  }

  dbInsertPlans(plans);

  return NextResponse.json({ inserted: plans.length, month: target.label });
}
