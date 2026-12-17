# Sistema de Finanças — Front-end (Angular)

Front-end do sistema de finanças do Isaac: separar por pessoa os gastos de um
cartão compartilhado (Isaac e Maria Isabel), com compras parceladas e fatura
por pessoa. Regras de negócio validadas em 17/12/2026 (ver `../ideia.md`).

## Como rodar

```bash
npm install
npm start        # http://localhost:4200
npm run build    # build de produção em dist/
```

## Telas

- **Visão geral** (`/`) — total do mês por pessoa, comprometido futuro e lançamentos recentes.
- **Lançamentos** (`/lancamentos`) — lista com filtro por pessoa/cartão/mês; editar e excluir (com confirmação).
- **Novo lançamento** (`/novo-lancamento`) — gasto de uma pessoa, compra dividida metade/metade ou estorno (valor negativo).
- **Compra parcelada** (`/compra-parcelada`) — gera as parcelas mês a mês (arredondamento com diferença na última); antecipar/cancelar encerra as futuras.
- **Fatura** (`/fatura`) — total por cartão e mês, quanto cada pessoa deve, já pagou e falta.
- **Comprometido futuro** (`/comprometido`) — parcelas futuras mês a mês por pessoa.
- **Pessoas** (`/pessoas`) — cadastro só com nome.
- **Cartões** (`/cartoes`) — nome, limite, dia de fechamento e dia de vencimento.

## Estrutura

- `src/app/core/financas.service.ts` — dados e regras em memória (signals),
  com dados de exemplo. Os métodos espelham as operações que depois serão
  chamadas HTTP ao back-end Spring Boot.
- `src/app/pages/` — uma tela por arquivo (standalone components).
- Tema escuro estilo JARVIS com detalhes em ciano (`src/styles.css`), CSS puro.

> Ainda sem back-end: os dados vivem na memória do navegador e voltam ao
> exemplo ao recarregar a página.
