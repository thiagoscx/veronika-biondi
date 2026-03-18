# CLAUDE.md — Contexto para o Assistente de IA

Este arquivo descreve o contexto do projeto, os padrões da Marketizo e como evoluir o sistema.

---

## Contexto do projeto

**calendario-stories** é o **Direcionador Estratégico de Stories** da Marketizo Assessoria. O sistema guia profissionais de saúde e estética na criação e execução de sequências estratégicas de Instagram Stories.

Cada **Plano de Stories** (`StoryPlan`) contém:
- Data, horário e cliente responsável
- Título, tema e pilar estratégico (atendimento, resultados, lifestyle)
- Tipo de sequência (cronologia intencional, agendamento, autoridade, engajamento, bastidor, conexão)
- Nível de consciência do público (`AwarenessLevel`)
- Resumo estratégico e objetivo da sequência
- **Steps individuais** (`StoryStep`) com: função (role), objetivo, sugestão de fala, texto na tela, orientação visual, interação e CTA
- Instruções de gravação (`filmingTips`)
- Checklist de execução (`PlanChecklist`)

O sistema também conta com uma **Biblioteca Estratégica** (`StrategicCard`) — estruturas reutilizáveis de sequências para usar como referência.

---

## Padrão Marketizo

Este projeto é um **template base** para futuros webapps da Marketizo. Ao evoluir ou criar novos projetos:

- Mantenha a **separação de camadas**: `types/` → `data/` → `lib/` → `components/` → `app/`
- **Não misture lógica de dados com UI**. Todo acesso a dados passa por `/lib/`
- **Componentes reutilizáveis** ficam em `/components/ui/`
- **Componentes de domínio** ficam em subpastas dentro de `/components/` (ex: `/components/plans/`)
- Use **TypeScript estrito** — evite `any`
- **Tailwind CSS** para estilização — sem CSS modules ou styled-components
- Mantenha o projeto **simples** — não adicione dependências sem necessidade clara

---

## Estrutura de arquivos

```
types/
  storyPlan.ts         — tipos principais: StoryPlan, StoryStep, StrategicCard, etc.

data/
  storyPlans.ts        — mock de planos de stories
  libraryCards.ts      — mock de cards da biblioteca estratégica

lib/
  storyPlans.ts        — funções de acesso: getStoryPlans, getStoryPlanById, getClients, getLibraryCards
  utils.ts             — helpers de formatação e dicionários de labels/cores

components/
  ui/
    Badge.tsx          — badge genérico reutilizável
    EmptyState.tsx     — estado vazio reutilizável
  plans/
    PlanCard.tsx       — card de plano para a listagem
    PlanFilters.tsx    — filtros client-side da listagem
    PlanDashboard.tsx  — dashboard com filtros + grid de cards
    StoryStepCard.tsx  — card de step individual dentro de um plano

app/
  page.tsx             — landing page (hero + features)
  dashboard/
    page.tsx           — listagem de planos com filtros
    [id]/
      page.tsx         — detalhe de um plano (steps + checklist + dicas)
  biblioteca/
    page.tsx           — biblioteca estratégica com cards de sequências
```

---

## Como evoluir o sistema

### Trocar a fonte de dados

Edite apenas `/lib/storyPlans.ts`. As interfaces (`getStoryPlans`, `getStoryPlanById`, `getClients`, `getLibraryCards`) devem permanecer iguais.

### Adicionar novo tipo de sequência

1. Adicione o valor em `SequenceType` em `/types/storyPlan.ts`
2. Adicione o label em `SEQUENCE_TYPE_LABELS` em `/lib/utils.ts`
3. Adicione a cor em `SEQUENCE_TYPE_COLORS` em `/lib/utils.ts`
4. Adicione a opção em `SEQUENCE_OPTIONS` em `/components/plans/PlanFilters.tsx`

### Adicionar novo status de plano

Mesmo processo: `PlanStatus` → `STATUS_LABELS` → `STATUS_COLORS`.

### Adicionar autenticação (quando necessário)

- Use Next.js middleware (`/middleware.ts`) para proteger rotas
- Recomendado: NextAuth.js ou Clerk
- Não modificar a estrutura de dados ou componentes para isso

### Criar um novo webapp com base neste template

1. Clone este repositório
2. Renomeie o projeto no `package.json`
3. Troque os tipos em `/types/` pelo domínio do novo projeto
4. Troque o mock em `/data/` pelos dados do novo projeto
5. Adapte `/lib/` para a nova lógica de acesso a dados
6. Adapte os componentes mantendo a estrutura de pastas

---

## O que NÃO fazer

- Não adicionar banco de dados sem necessidade (mock é suficiente para começar)
- Não implementar autenticação prematuramente
- Não criar abstrações genéricas que não são usadas em pelo menos 2 lugares
- Não usar `useEffect` para buscar dados — prefira Server Components
- Não instalar bibliotecas de UI prontas (shadcn, chakra, etc.) sem aprovação — o projeto usa Tailwind puro
