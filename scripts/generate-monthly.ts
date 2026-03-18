/**
 * Cron de geração mensal de planos de stories.
 *
 * Roda no dia 25 de cada mês e gera os planos do mês seguinte para a Natália.
 *
 * Fluxo:
 *   1. Busca últimos posts do Instagram via Apify
 *   2. Determina sazonalidades do próximo mês
 *   3. Chama Claude API com todo o contexto
 *   4. Faz POST para o app no VPS → salva no SQLite
 *
 * Variáveis de ambiente (em .env.local):
 *   ANTHROPIC_API_KEY
 *   APIFY_API_TOKEN
 *   GENERATE_API_SECRET
 *   APP_URL (default: https://nataliapotrich.marketizo.com.br)
 */

import { GoogleGenAI } from "@google/genai";
import { ApifyClient } from "apify-client";
import fs from "fs";
import path from "path";
import { getSeasonalities } from "./seasonalities";

// Carregar .env.local manualmente
const envPath = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf-8").split("\n");
  for (const line of lines) {
    const [key, ...rest] = line.split("=");
    if (key && rest.length && !process.env[key.trim()]) {
      process.env[key.trim()] = rest.join("=").trim();
    }
  }
}

const GEMINI_API_KEY = process.env.GEMINI_API_KEY!;
const APIFY_API_TOKEN = process.env.APIFY_API_TOKEN!;
const GENERATE_API_SECRET = process.env.GENERATE_API_SECRET!;
const APP_URL = process.env.APP_URL ?? "https://nataliapotrich.marketizo.com.br";
const INSTAGRAM_USERNAME = "nataliapotrich";

// --- 1. Buscar Instagram via Apify ---
async function fetchInstagramContext(): Promise<string> {
  if (!APIFY_API_TOKEN) {
    console.warn("⚠️  APIFY_API_TOKEN não configurado — gerando sem contexto do Instagram.");
    return "Contexto do Instagram não disponível nesta execução.";
  }

  try {
    console.log("📱 Buscando Instagram via Apify...");
    const client = new ApifyClient({ token: APIFY_API_TOKEN });

    const run = await client.actor("apify/instagram-profile-scraper").call({
      usernames: [INSTAGRAM_USERNAME],
      resultsLimit: 12,
    });

    const { items } = await client.dataset(run.defaultDatasetId).listItems();
    if (!items.length) return "Nenhum post retornado pelo Apify.";

    const profile = items[0] as Record<string, unknown>;
    const posts = (profile.latestPosts ?? []) as Array<{ caption?: string; timestamp?: string; type?: string }>;

    const postsSummary = posts
      .slice(0, 10)
      .map((p, i) => `Post ${i + 1} (${p.timestamp?.slice(0, 10) ?? "?"}): ${p.caption?.slice(0, 300) ?? "(sem legenda)"}`)
      .join("\n\n");

    return `
Bio atual: ${profile.biography ?? ""}
Seguidores: ${profile.followersCount ?? "?"}

Últimos posts:
${postsSummary}
    `.trim();
  } catch (err) {
    console.warn("⚠️  Erro ao buscar Instagram:", err);
    return "Erro ao buscar Instagram. Gerando sem contexto do perfil.";
  }
}

// --- 2. Contexto estratégico ---
function getKnowledge(): string {
  const p = path.join(process.cwd(), "docs", "knowledge.md");
  return fs.existsSync(p) ? fs.readFileSync(p, "utf-8") : "";
}

function getClientConfig(): string {
  const p = path.join(process.cwd(), "data", "clients", "natalia-potrich", "config.ts");
  return fs.existsSync(p) ? fs.readFileSync(p, "utf-8") : "";
}

// --- 3. Determinar mês alvo ---
function getTargetMonth(): { year: number; month: number; label: string } {
  const now = new Date();
  let month = now.getMonth() + 2; // próximo mês (1-based)
  let year = now.getFullYear();
  if (month > 12) { month = 1; year++; }
  const MONTHS = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
  return { year, month, label: `${MONTHS[month - 1]} ${year}` };
}

function getDaysInMonth(year: number, month: number): string[] {
  const days: string[] = [];
  const daysCount = new Date(year, month, 0).getDate();
  // Propor ~14 datas bem distribuídas, priorizando dias úteis
  for (let d = 1; d <= daysCount; d++) {
    const date = new Date(year, month - 1, d);
    const dow = date.getDay(); // 0=Dom
    if (dow !== 0) { // Excluir domingos (manter sábado para lifestyle)
      const str = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      days.push(str);
    }
  }
  // Selecionar ~14 datas espaçadas
  const step = Math.floor(days.length / 14);
  return days.filter((_, i) => i % step === 0).slice(0, 14);
}

// --- 4. Gerar planos via Claude ---
async function generatePlans(
  instagramContext: string,
  targetMonth: { year: number; month: number; label: string },
  dates: string[]
): Promise<unknown[]> {
  const knowledge = getKnowledge();
  const clientConfig = getClientConfig();
  const seasonalities = getSeasonalities(targetMonth.year, targetMonth.month);
  const seasonText = seasonalities.map(s => `- ${s.name}: ${s.relevance}`).join("\n");

  const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

  const prompt = `Você é o estrategista de conteúdo da Marketizo. Crie 14 planos de stories para a Dra. Natália Potrich para o mês de ${targetMonth.label}.

## Conhecimento estratégico Marketizo
${knowledge.slice(0, 4000)}

## Configuração do cliente
${clientConfig.slice(0, 2000)}

## Contexto atual do Instagram dela
${instagramContext}

## Sazonalidades de ${targetMonth.label}
${seasonText || "Sem sazonalidades específicas identificadas."}

## Datas disponíveis (use exatamente estas)
${dates.join(", ")}

## Instruções de geração

Gere 14 planos completos. Cada plano deve ser um objeto JSON com esta estrutura exata:

{
  "id": "np-MMYY-01" (use o mês e ano, ex: np-0426-01 para abril/2026),
  "clientId": "natalia-potrich",
  "client": "Dra. Natália Potrich",
  "date": "YYYY-MM-DD",
  "time": "HH:MM",
  "title": "...",
  "theme": "...",
  "pillar": "atendimento" | "resultados" | "lifestyle",
  "sequenceType": "cronologia_intencional" | "agendamento" | "autoridade" | "engajamento" | "bastidor" | "conexao",
  "awarenessLevel": "desconhece_problema" | "reconhece_problema" | "considera_solucao" | "pronto_para_comprar",
  "strategicGoal": "...",
  "summary": "...",
  "steps": [
    {
      "id": "np-MMYY-01-s1",
      "order": 1,
      "role": "gancho" | "contexto" | "historia" | "semelhanca" | "autoridade" | "resultado" | "prova_social" | "escassez" | "cta" | "engajamento" | "bastidor" | "lifestyle",
      "objective": "...",
      "suggestedScript": "...",
      "onScreenText": "...",
      "visualDirection": "...",
      "interactionType": "nenhum" | "enquete" | "caixinha" | "termometro" | "emoji_slider",
      "cta": "...",
      "durationHint": "15s"
    }
  ],
  "filmingTips": ["...", "..."],
  "checklist": { "scriptRead": false, "recorded": false, "reviewed": false, "posted": false, "directFollowUp": false },
  "status": "planejado"
}

Regras obrigatórias:
- Use SEMPRE "tu" (nunca "você") nos roteiros — dialeto gaúcho da Natália
- Tom aforístico: frases curtas e densas
- Varie os tipos de sequência entre os 14 planos
- Inclua pelo menos 2 planos de agendamento (conversão direta)
- Inclua pelo menos 2 planos de lifestyle/conexão
- Conecte alguns planos às sazonalidades do mês
- Conecte com o que está rolando no Instagram dela (se disponível)
- Cada plano deve ter entre 3 e 8 steps
- RETORNE APENAS o array JSON, sem markdown, sem explicações

Retorne: [ { plano1 }, { plano2 }, ... ]`;

  console.log("🤖 Chamando Gemini API...");
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });

  const rawText = response.text ?? "";

  // Extrair array JSON
  const jsonMatch = rawText.match(/\[[\s\S]*\]/);
  if (!jsonMatch) throw new Error("Claude não retornou um array JSON válido");

  return JSON.parse(jsonMatch[0]);
}

// --- 5. Enviar para o app ---
async function postPlansToApp(plans: unknown[]): Promise<void> {
  console.log(`📤 Enviando ${plans.length} planos para ${APP_URL}...`);

  const res = await fetch(`${APP_URL}/api/plans/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${GENERATE_API_SECRET}`,
    },
    body: JSON.stringify({ plans }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Erro na API: ${res.status} — ${body}`);
  }

  const data = await res.json();
  console.log(`✅ ${data.inserted} planos inseridos no banco.`);
}

// --- Main ---
async function main() {
  console.log("🚀 Iniciando geração mensal de planos...\n");

  const targetMonth = getTargetMonth();
  const dates = getDaysInMonth(targetMonth.year, targetMonth.month);

  console.log(`📅 Gerando para: ${targetMonth.label}`);
  console.log(`📆 Datas selecionadas: ${dates.join(", ")}\n`);

  const instagramContext = await fetchInstagramContext();
  console.log("\n📱 Contexto Instagram:\n", instagramContext.slice(0, 500), "...\n");

  const plans = await generatePlans(instagramContext, targetMonth, dates);
  console.log(`\n✍️  ${plans.length} planos gerados.\n`);

  await postPlansToApp(plans);

  console.log("\n🎉 Geração concluída com sucesso!");
}

main().catch((err) => {
  console.error("❌ Erro fatal:", err);
  process.exit(1);
});
