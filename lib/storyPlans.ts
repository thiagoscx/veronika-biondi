import { StoryPlan, PlanFilters, StrategicCard } from "@/types/storyPlan";
import { ClientConfig } from "@/types/client";
import {
  allStoryPlans,
  allLibraryCards,
  allClientConfigs,
} from "@/data/clients";

/**
 * Camada de acesso a dados — multi-cliente.
 * O cliente ativo é definido pela variável de ambiente CLIENT_ID.
 * Cada instância deployada no EasyPanel tem seu próprio CLIENT_ID.
 *
 * Para adicionar um novo cliente:
 *   1. Criar pasta em /data/clients/<slug>/
 *   2. Criar config.ts, storyPlans.ts, libraryCards.ts
 *   3. Exportar em /data/clients/index.ts
 *   4. No EasyPanel: criar service com ENV CLIENT_ID=<slug>
 */

export function getActiveClientId(): string {
  return process.env.CLIENT_ID ?? "natalia-potrich";
}

export async function getActiveClientConfig(): Promise<ClientConfig> {
  const id = getActiveClientId();
  const config = allClientConfigs.find((c) => c.id === id);
  if (!config) throw new Error(`Client config not found for CLIENT_ID="${id}"`);
  return config;
}

function applyFilters(plans: StoryPlan[], filters?: PlanFilters): StoryPlan[] {
  if (!filters) return plans;
  return plans.filter((p) => {
    if (filters.client && p.clientId !== filters.client && p.client !== filters.client) return false;
    if (filters.status && p.status !== filters.status) return false;
    if (filters.pillar && p.pillar !== filters.pillar) return false;
    if (filters.sequenceType && p.sequenceType !== filters.sequenceType) return false;
    return true;
  });
}

export async function getStoryPlans(filters?: PlanFilters): Promise<StoryPlan[]> {
  const clientId = getActiveClientId();

  // Seed SQLite on first run
  const { dbGetPlansByClient, dbCountByClient, dbSeedPlans } = await import("./db");
  if (dbCountByClient(clientId) === 0) {
    const staticPlans = allStoryPlans.filter((p) => p.clientId === clientId);
    if (staticPlans.length > 0) dbSeedPlans(staticPlans);
  }

  const plans = dbGetPlansByClient(clientId);
  return applyFilters(plans, filters);
}

export async function getStoryPlanById(id: string): Promise<StoryPlan | null> {
  const clientId = getActiveClientId();
  const { dbGetPlanById, dbCountByClient, dbSeedPlans } = await import("./db");

  // Seed if needed
  if (dbCountByClient(clientId) === 0) {
    const staticPlans = allStoryPlans.filter((p) => p.clientId === clientId);
    if (staticPlans.length > 0) dbSeedPlans(staticPlans);
  }

  return dbGetPlanById(id, clientId);
}

export async function getClients(): Promise<string[]> {
  const clientId = getActiveClientId();
  const seen = new Set<string>();
  const clients: string[] = [];
  for (const p of allStoryPlans) {
    if (p.clientId !== clientId) continue;
    if (!seen.has(p.client)) {
      seen.add(p.client);
      clients.push(p.client);
    }
  }
  return clients.sort();
}

export async function getClientConfigs(): Promise<ClientConfig[]> {
  return allClientConfigs.filter((c) => c.active);
}

export async function getClientConfigById(id: string): Promise<ClientConfig | null> {
  return allClientConfigs.find((c) => c.id === id) ?? null;
}

export async function getLibraryCards(clientId?: string): Promise<StrategicCard[]> {
  const activeClientId = clientId ?? getActiveClientId();
  return allLibraryCards.filter((c) => c.clientId === activeClientId);
}
