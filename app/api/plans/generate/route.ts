import { NextRequest, NextResponse } from "next/server";
import { dbInsertPlans } from "@/lib/db";
import { StoryPlan } from "@/types/storyPlan";

export async function POST(req: NextRequest) {
  const secret = process.env.GENERATE_API_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "GENERATE_API_SECRET não configurado" }, { status: 500 });
  }

  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const body = await req.json();
  const plans: StoryPlan[] = body.plans;

  if (!Array.isArray(plans) || plans.length === 0) {
    return NextResponse.json({ error: "plans[] obrigatório" }, { status: 400 });
  }

  dbInsertPlans(plans);

  return NextResponse.json({ inserted: plans.length });
}
