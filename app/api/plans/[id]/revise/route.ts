import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { getActiveClientId, getActiveClientConfig } from "@/lib/storyPlans";
import { dbGetPlanById, dbUpsertPlan, dbCountByClient, dbSeedPlans } from "@/lib/db";
import { StoryPlan } from "@/types/storyPlan";
import fs from "fs";
import path from "path";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

function getKnowledge(): string {
  try {
    return fs.readFileSync(path.join(process.cwd(), "docs", "knowledge.md"), "utf-8");
  } catch {
    return "";
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const clientId = getActiveClientId();

  if (dbCountByClient(clientId) === 0) {
    const { allStoryPlans } = await import("@/data/clients");
    const staticPlans = allStoryPlans.filter((p) => p.clientId === clientId);
    if (staticPlans.length > 0) dbSeedPlans(staticPlans);
  }

  const plan = dbGetPlanById(params.id, clientId);
  if (!plan) {
    return NextResponse.json({ error: "Plano não encontrado" }, { status: 404 });
  }

  const body = await req.json();
  const feedback: string = body.feedback?.trim();
  if (!feedback) {
    return NextResponse.json({ error: "Feedback obrigatório" }, { status: 400 });
  }

  const [config, knowledge] = await Promise.all([
    getActiveClientConfig(),
    Promise.resolve(getKnowledge()),
  ]);

  const prompt = `Você é um estrategista de conteúdo da Marketizo. Revise este plano de stories com base no feedback da profissional.

## Cliente
- Nome: ${config.name}
- Tom de voz: ${config.toneOfVoice.join(", ")}
- Nota estratégica: ${config.strategicNotes}

## Conhecimento estratégico (resumo)
${knowledge.slice(0, 2000)}

## Plano atual (JSON)
${JSON.stringify(plan, null, 2)}

## Feedback da profissional
"${feedback}"

## Instruções
Revise o plano com base no feedback. Mantenha a estrutura JSON exata. Retorne APENAS o JSON do plano completo, sem markdown, sem explicações. Use sempre "tu" (não "você") nos roteiros.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });

  const rawText = response.text ?? "";

  const jsonMatch = rawText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    return NextResponse.json({ error: "Resposta inválida da IA" }, { status: 500 });
  }

  let revised: StoryPlan;
  try {
    revised = JSON.parse(jsonMatch[0]);
  } catch {
    return NextResponse.json({ error: "JSON inválido na resposta da IA" }, { status: 500 });
  }

  revised.id = plan.id;
  revised.clientId = plan.clientId;

  dbUpsertPlan(revised);

  return NextResponse.json({ plan: revised });
}
