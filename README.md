# Calendário de Stories — Marketizo Assessoria

Webapp para visualização do calendário estratégico de publicações, com data, horário, estratégia e status de cada conteúdo.

---

## Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- Node.js 20

---

## Rodar localmente

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/calendario-stories.git
cd calendario-stories
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure as variáveis de ambiente

```bash
cp .env.example .env.local
# edite .env.local se necessário
```

### 4. Inicie o servidor de desenvolvimento

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

---

## Subir no GitHub

```bash
git init
git add .
git commit -m "feat: projeto inicial calendario-stories"
git remote add origin https://github.com/seu-usuario/calendario-stories.git
git push -u origin main
```

---

## Deploy no EasyPanel

### Pré-requisitos
- EasyPanel instalado no servidor
- Repositório no GitHub

### Passos

1. **No EasyPanel**, crie um novo serviço do tipo **App**
2. Conecte ao repositório GitHub
3. Configure:
   - **Build Method**: Dockerfile
   - **Port**: `3000`
4. Adicione as variáveis de ambiente (copie de `.env.example`)
5. Clique em **Deploy**

O `Dockerfile` já está configurado com build multi-stage e output standalone, pronto para produção.

---

## Estrutura do projeto

```
/app              → Páginas (Next.js App Router)
/components       → Componentes reutilizáveis
  /ui             → Componentes genéricos (Badge, EmptyState, etc.)
  /stories        → Componentes específicos do domínio
/data             → Mock inicial de dados
/lib              → Lógica de negócio e acesso a dados
/types            → Tipos TypeScript
```

---

## Integração futura de dados

Os dados hoje vêm do mock em `/data/stories.ts`.
Para integrar com uma fonte real, edite apenas `/lib/stories.ts` — a interface pública não muda.

Exemplos de fontes suportadas:
- Google Sheets (via API)
- REST API externa
- Banco de dados (Prisma, Supabase)

---

## Scripts disponíveis

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run start` | Inicia o servidor de produção |
