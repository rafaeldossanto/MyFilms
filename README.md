# MyFilms

Catálogo de filmes: encontre o que está disponível nas suas assinaturas de streaming e assista aos clássicos gratuitos direto no app.

## Funcionalidades

- **Explorar**: busca de filmes por título (com tolerância a erros de digitação) e filtros: todos, por assinatura, grátis no app
- **Minhas assinaturas**: escolha dos serviços que você assina no Brasil (Netflix, Prime Video, Disney+, HBO Max…), salva no navegador
- **Grátis no app**: clássicos em domínio público (Wikimedia Commons) para assistir no próprio app

## Stack

- [vinext](https://github.com/cloudflare/vinext) (Next.js sobre Vite) rodando em Cloudflare Workers
- React 19, TypeScript, Tailwind CSS 4
- Catálogo em tempo real via [Streaming Availability API](https://www.movieofthenight.com/about/api) (`/api/catalog`, servido em `worker/index.ts`)

## Como rodar

Requer Node.js `>=22.13.0`.

```bash
npm run install:ci   # instala as dependências (npm ci)
npm run dev          # preview com HMR em http://localhost:5173
npm run build        # build de produção em dist/
npm start            # roda o build localmente com Wrangler
npm run lint
```

### Catálogo em tempo real

Sem chave de API, a seção "Das suas assinaturas" mostra uma seleção inicial fixa (`lib/films.ts`). Para consultar a disponibilidade real, crie um arquivo `.dev.vars` (ignorado pelo Git) com:

```
STREAMING_AVAILABILITY_API_KEY=<sua chave>
```

## Estrutura

| Caminho | O que tem |
| --- | --- |
| `app/page.tsx` | Página principal: busca, abas, grade de filmes, modais de assinaturas e player |
| `app/globals.css` | Estilos do app |
| `lib/films.ts` | Serviços de streaming, seleção inicial e clássicos gratuitos |
| `lib/streaming-catalog.ts` | Proxy do catálogo (`/api/catalog` e `/api/catalog/services`) |
| `lib/title-search.ts` | Busca por título com normalização de acentos e distância de edição |
| `worker/index.ts` | Entrada do Worker: rotas da API e handler do vinext |
