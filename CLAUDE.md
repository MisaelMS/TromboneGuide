# CLAUDE.md

## Projeto

TromboneGuide: app que escuta uma música, detecta o tom (maior + relativa menor), mostra os graus e, a partir do estilo musical, traz a teoria do que o trombonista deve fazer.

**Idioma:** conversar sempre em português (pt-BR). Textos de interface, comentários e mensagens em português; identificadores de código podem ser em inglês.

## Decisões

- **Plataforma:** web (PWA) para uso no iPhone, desenvolvida no Windows. Se esbarrar em limites do iOS, empacotar depois como app nativo (ex.: Capacitor), reaproveitando o código.
- **Frontend:** React + TypeScript + Vite em `web/`. **Biblioteca de UI: Ant Design (antd v6)**, usada sempre que houver componente adequado (tema escuro, locale pt_BR, cor primária latão `#d4a017`).
- **Backend:** Node.js + Express 5 + `pg` em `server/` (TypeScript rodado com `tsx`, sem build). Banco **PostgreSQL** local (`tromboneguide`, usuário próprio; credenciais só em `server/.env`, fora do git). Ainda não hospedado: o GitHub Pages usa os dados embutidos em `web/src/theory/styles/`.
- **Teoria por estilo:** tipo `StyleTheory` em `web/src/theory/types.ts`, espelhado em `server/db/schema.sql`. Graus em notação romana (`IV`, `V7/ii`, `bVII`, `iiø`, `I7M`) resolvidos por `web/src/music/degrees.ts`; cifra brasileira (`7M`, `m7(b5)`). O conteúdo de `web/src/theory/styles/` é a carga inicial do banco (`npm run db:seed`) e a reserva quando a API não responde. Conteúdo ainda em rascunho, a revisar pelo usuário.
- **Notas:** padrão em Dó (altura real); opção para alternar para Si bemol virá depois.
- **Detecção de tom:** cromagrama a partir do `AnalyserNode` + perfis Krumhansl-Kessler, agrupando cada tom maior com a sua relativa menor. Microfone sem tratamento de voz (echoCancellation/noiseSuppression/autoGainControl desligados).
- **Som do sistema** (getDisplayMedia) só existe em Chrome/Edge no computador; no iPhone é impossível ouvir o áudio de outro app.

## Estrutura do app

- Rotas com `react-router` em **HashRouter** (`#/tom`), porque o GitHub Pages não redireciona rotas para o `index.html`. Rotas em `src/App.tsx`, layout em `src/layout/AppLayout.tsx`.
- Menu definido em `src/navigation.tsx`. Áreas futuras entram no menu com `soon: true` (marca "Em breve") e uma página de "em breve", como `/treino` ("Treino de harmonia": exercícios de campo harmônico, graus e percepção para fazer tudo sem o app).
- Página inicial (`/`): botão central grande que leva à função principal, `/tom` (Descobrir o tom).

## Comandos (em `web/`)

```bash
npm run dev     # servidor local
npm test        # vitest
npm run lint    # oxlint
npm run build   # tsc + vite build
```

## Comandos (em `server/`)

```bash
npm run dev          # API em http://localhost:3001 (lê server/.env)
npm run db:migrate   # cria/completa as tabelas (db/schema.sql)
npm run db:seed      # carga inicial; -- --force regrava tudo
npm test             # inclui teste de ida e volta no banco (pulado sem DATABASE_URL)
npm run typecheck
```

Publicação: GitHub Actions (`.github/workflows/pages.yml`) publica `web/dist` no GitHub Pages a cada push na `main`.
