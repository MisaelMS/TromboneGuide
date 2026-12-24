# CLAUDE.md

## Projeto

TromboneGuide: app que escuta uma música, detecta o tom (maior + relativa menor), mostra os graus e, a partir do estilo musical, traz a teoria do que o trombonista deve fazer.

**Idioma:** conversar sempre em português (pt-BR). Textos de interface, comentários e mensagens em português; identificadores de código podem ser em inglês.

## Decisões

- **Plataforma:** web (PWA) para uso no iPhone, desenvolvida no Windows. Se esbarrar em limites do iOS, empacotar depois como app nativo (ex.: Capacitor), reaproveitando o código.
- **Frontend:** React + TypeScript + Vite em `web/`. **Biblioteca de UI: Ant Design (antd v6)**, usada sempre que houver componente adequado (tema escuro, locale pt_BR, cor primária latão `#d4a017`).
- **Backend (futuro):** Node.js em `server/`, com banco de dados guardando a teoria por estilo (ex.: gospel → graus I, IV, V; ataques no IV…).
- **Notas:** padrão em Dó (altura real); opção para alternar para Si bemol virá depois.
- **Detecção de tom:** cromagrama a partir do `AnalyserNode` + perfis Krumhansl-Kessler, agrupando cada tom maior com a sua relativa menor. Microfone sem tratamento de voz (echoCancellation/noiseSuppression/autoGainControl desligados).
- **Som do sistema** (getDisplayMedia) só existe em Chrome/Edge no computador; no iPhone é impossível ouvir o áudio de outro app.

## Comandos (em `web/`)

```bash
npm run dev     # servidor local
npm test        # vitest
npm run lint    # oxlint
npm run build   # tsc + vite build
```

Publicação: GitHub Actions (`.github/workflows/pages.yml`) publica `web/dist` no GitHub Pages a cada push na `main`.
