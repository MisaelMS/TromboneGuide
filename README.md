# TromboneGuide

App para ajudar a tocar trombone: escuta a música que está tocando, descobre o **tom** (e a relativa menor), mostra os **graus** do campo harmônico e, a partir do estilo da música (gospel, samba, jazz…), traz a **teoria do que fazer** em cada grau.

## Páginas

| Página | Rota | Situação |
|---|---|---|
| Início | `#/` | Menu e botão central que leva ao Descobrir o tom |
| Descobrir o tom | `#/tom` | Pronta: tom, relativa menor e graus. Teoria por estilo em breve |
| Aprender de cabeça | `#/aprender` | Em breve: exercícios práticos para fazer tudo isso sem o app |

## Como funciona a detecção de tom

1. Ouve o áudio (microfone, som do computador ou arquivo).
2. A cada 100 ms calcula quanto de cada uma das 12 notas aparece no som (**cromagrama**).
3. Acumula isso ao longo dos últimos segundos e compara com o perfil típico de cada tonalidade (perfis de Krumhansl-Kessler).
4. Mostra o tom maior, a relativa menor (mesma armadura) e os graus: I, ii, iii, IV, V, vi, vii°.

Tudo roda no próprio aparelho, sem enviar áudio para servidor. As notas são mostradas em **Dó (altura real)**. A opção para trombone em Si bemol virá depois.

### Fontes de áudio

| Fonte | Onde funciona | Observação |
|---|---|---|
| Microfone | iPhone, Android, computador | No iPhone, toque a música pelo alto-falante (com fone o microfone não ouve). |
| Som do PC | Chrome/Edge no computador | Ouve direto o Spotify/YouTube. Escolha "Tela inteira" e marque "Compartilhar áudio do sistema". **Não existe no iPhone**: o iOS não deixa um app ouvir o som de outro. |
| Arquivo | Todos | Bom para testar com músicas cujo tom você já conhece. |

## Rodar localmente

Requer Node.js 22+.

```bash
cd web
npm install
npm run dev      # http://localhost:5173
npm test         # testes da teoria e da detecção
npm run build    # gera web/dist
```

Para testar no celular é preciso HTTPS (exigência do navegador para usar o microfone). Use a versão publicada no GitHub Pages.

## Estrutura

```
web/                 Frontend (React + TypeScript + Vite + Ant Design)
  src/pages/         Uma página por rota (Início, Descobrir o tom, Aprender)
  src/layout/        Topo com menu (horizontal no PC, gaveta no celular)
  src/navigation.tsx Itens do menu; "soon: true" marca o que é em breve
  src/audio/         Captura de áudio e cromagrama
  src/music/         Teoria (escalas, graus) e estimativa de tom
  src/components/    Componentes visuais
```

Próximas etapas: backend em Node.js com banco de dados para a teoria por estilo musical, opção Dó/Si bemol e instalação como app (PWA).
