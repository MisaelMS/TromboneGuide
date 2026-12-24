# TromboneGuide

App para ajudar a tocar trombone: escuta a música que está tocando, descobre o **tom** (e a relativa menor), mostra os **graus** do campo harmônico e, a partir do estilo da música (gospel, samba, jazz…), traz a **teoria do que fazer** em cada grau.

## Páginas

| Página | Rota | Situação |
|---|---|---|
| Início | `#/` | Menu e botão central que leva ao Descobrir o tom |
| Descobrir o tom | `#/tom` | Tom, relativa menor, graus e teoria por estilo (gospel, samba, forró, blues, jazz) |
| Treino de harmonia | `#/treino` | Em breve: exercícios de campo harmônico, graus e percepção para fazer tudo sem o app |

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

## Teoria por estilo

Escolhido o estilo, o app mostra no tom detectado (ou escolhido à mão):

- os graus que o estilo usa, já como acordes do tom, com a função e o que o trombone faz em cada um;
- progressões comuns;
- escalas recomendadas, com as notas;
- articulação e dicas para o trombone.

Os graus são escritos em notação romana (`IV`, `V7/ii`, `bVII`, `iiø`…) e o app converte para o acorde do tom (`web/src/music/degrees.ts`). O conteúdo fica no banco **PostgreSQL**; o conteúdo inicial está em `web/src/theory/styles/` e serve de carga inicial do banco e de reserva quando a API não está disponível (caso do GitHub Pages, enquanto a API não for hospedada).

## Rodar localmente

Requer Node.js 22+ e PostgreSQL.

### Banco e API (`server/`)

```powershell
cd server
npm install
copy .env.example .env                                         # e troque a senha
powershell -ExecutionPolicy Bypass -File .\db\setup.ps1        # cria usuário e banco (pede a senha do postgres)
npm run db:migrate                                             # cria as tabelas
npm run db:seed                                                # carga inicial dos estilos
npm run dev                                                    # API em http://localhost:3001/api/styles
```

`npm run db:seed` só grava estilos que ainda não existem; `npm run db:seed -- --force` regrava todos (apaga edições feitas no banco).

Para ver e editar as tabelas, use o DBeaver: nova conexão PostgreSQL, host `localhost`, porta `5432`, banco `tromboneguide`, usuário e senha do `server/.env`.

### Frontend (`web/`)

```bash
cd web
npm install
npm run dev      # http://localhost:5173
npm test         # testes da teoria e da detecção
npm run build    # gera web/dist
```

Com `web/.env.local` contendo `VITE_API_URL=http://localhost:3001`, o frontend busca os estilos na API (o cartão mostra "dados do banco"). Sem isso, usa os dados embutidos.

Para testar no celular é preciso HTTPS (exigência do navegador para usar o microfone). Use a versão publicada no GitHub Pages.

## Estrutura

```
web/                 Frontend (React + TypeScript + Vite + Ant Design)
  src/pages/         Uma página por rota (Início, Descobrir o tom, Treino de harmonia)
  src/layout/        Topo com menu (horizontal no PC, gaveta no celular)
  src/navigation.tsx Itens do menu; "soon: true" marca o que é em breve
  src/audio/         Captura de áudio e cromagrama
  src/music/         Teoria (escalas, graus, graus → acordes) e estimativa de tom
  src/theory/        Teoria por estilo: tipos, conteúdo inicial e acesso à API
  src/components/    Componentes visuais
server/              API (Node.js + Express + PostgreSQL)
  db/schema.sql      Tabelas
  db/setup.ps1       Cria usuário e banco no PostgreSQL local
  src/               API, migração e carga inicial
```

Próximas etapas: hospedar a API e o banco (para o iPhone usar os dados do banco), tela para editar a teoria, opção Dó/Si bemol e instalação como app (PWA).
