/**
 * Sazonalidades mensais brasileiras relevantes para clínicas de estética/HOF.
 * Usadas pelo cron de geração para personalizar os planos do mês.
 */
export interface Seasonality {
  date?: string; // YYYY-MM-DD se data fixa
  name: string;
  relevance: string; // como conectar ao nicho
}

export function getSeasonalities(year: number, month: number): Seasonality[] {
  const all: Record<number, Seasonality[]> = {
    1: [
      { name: "Verão", relevance: "Estética de verão — corpo, pele, autoestima. Corrida para procedimentos antes das férias." },
      { name: "Ano Novo — renovação", relevance: "Momento de recomeço. Conteúdo de metas, autocuidado e novos hábitos." },
      { date: `${year}-01-08`, name: "Dia da Família", relevance: "Conexão familiar, cuidado, presença. Tom humanizado." },
    ],
    2: [
      { name: "Carnaval", relevance: "Autoestima, aparência, beleza para se sentir poderosa. Período de alta busca por procedimentos rápidos." },
      { name: "Verão — reta final", relevance: "Últimas semanas de verão. Urgência nos procedimentos de estética corporal." },
      { date: `${year}-02-14`, name: "Dia dos Namorados (AR)", relevance: "Argentina celebra em fevereiro. Relevante se a audiência for ampla." },
    ],
    3: [
      { date: `${year}-03-08`, name: "Dia Internacional da Mulher", relevance: "Empoderamento feminino, autoestima, autocuidado como ato político. Conteúdo emocional forte." },
      { name: "Outono se aproxima", relevance: "Mudança de rotina de skincare, cuidados com pele mais seca." },
    ],
    4: [
      { name: "Páscoa", relevance: "Conexão familiar, descanso. Tom mais leve e conectado." },
      { name: "Outono", relevance: "Cuidados com pele seca, bioestimuladores, rotina de inverno começando." },
      { date: `${year}-04-22`, name: "Dia da Terra", relevance: "Sustentabilidade, naturalidade, beleza que respeita a essência." },
    ],
    5: [
      { date: `${year}-05-12`, name: "Dia das Mães", relevance: "Data de alto engajamento. Depoimentos de mães que se cuidam. Conteúdo emocional e de conexão." },
      { name: "Inverno se aproxima", relevance: "Início de bioestimuladores, cuidados preventivos, pele e cabelo no frio." },
    ],
    6: [
      { date: `${year}-06-12`, name: "Dia dos Namorados", relevance: "Autoestima, sentir-se bem para se relacionar. Procedimentos para o grande dia." },
      { name: "Inverno", relevance: "Cuidados com pele seca, lábios, olheiras mais marcadas. Bioestimuladores em alta." },
    ],
    7: [
      { name: "Férias de julho", relevance: "Público mais disponível. Conteúdo de bastidor e lifestyle em viagem." },
      { name: "Pleno inverno", relevance: "Pico de demanda por bioestimuladores, preenchimento de olheiras, hidratação labial." },
      { name: "Arraiá / Festa Junina", relevance: "Conteúdo leve, festivo, humanizado. Rotina de clínica no São João." },
    ],
    8: [
      { date: `${year}-08-01`, name: "Dia do Amigo", relevance: "Conteúdo de relacionamento, indicações, amigas que se cuidam juntas." },
      { date: `${year}-08-15`, name: "Dia do Beijo", relevance: "Procedimentos labiais, sorriso, harmonização orofacial — fit perfeito." },
      { name: "Inverno — reta final", relevance: "Últimas semanas para procedimentos de inverno antes da primavera." },
    ],
    9: [
      { date: `${year}-09-07`, name: "Independência do Brasil", relevance: "Tom de empoderamento, força, identidade própria." },
      { name: "Primavera", relevance: "Renovação, novos começos. Peeling, tratamentos de rejuvenescimento." },
      { name: "Beleza Beauty Fair (setor)", relevance: "Novidades do setor, tendências, autoridade técnica." },
    ],
    10: [
      { name: "Outubro Rosa", relevance: "Prevenção, autocuidado, saúde da mulher. Conteúdo de responsabilidade e cuidado." },
      { date: `${year}-10-15`, name: "Dia do Professor", relevance: "Posicionamento como educadora, conteúdo técnico e autoridade." },
      { name: "Primavera plena", relevance: "Skin prep para verão, procedimentos com tempo de recuperação." },
    ],
    11: [
      { name: "Black Friday", relevance: "Pacotes, combos, agenda especial. Urgência e escassez." },
      { name: "Novembro Azul (homens)", relevance: "Conteúdo de cuidado masculino, botox, harmonização para homens." },
      { name: "Pré-verão", relevance: "Alta demanda. Antecipação para os procedimentos de fim de ano." },
    ],
    12: [
      { name: "Natal", relevance: "Presente para si mesma. Conteúdo emocional, gratidão, retrospectiva do ano." },
      { name: "Réveillon / Ano Novo", relevance: "Última chance do ano. Procedimentos para entrar o ano bem. Urgência máxima." },
      { name: "Verão que chega", relevance: "Corrida para procedimentos de verão. Alto engajamento." },
    ],
  };

  return all[month] ?? [];
}
