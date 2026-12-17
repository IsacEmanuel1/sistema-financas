# Sistema de Finanças

Sistema web para separar, por pessoa, os gastos de um cartão de crédito compartilhado.

Quem lança os gastos é o dono do cartão: cada lançamento é atribuído a quem gastou
(ex.: água no nome do Isaac, Uber no nome da Maria Isabel) e o sistema soma os totais
por pessoa, por mês e por fatura — incluindo compras parceladas e o comprometido dos
próximos meses.

## Estrutura

- `frontend/` — front-end em Angular (tema escuro com detalhes em ciano)
- back-end em Spring Boot — em desenvolvimento

## Como rodar o front-end

```bash
cd frontend
npm install
npm start
```

Depois abra http://localhost:4200

## Telas

Visão geral · Lançamentos · Novo lançamento (gasto único, compra dividida e estorno) ·
Compra parcelada · Fatura · Comprometido futuro · Pessoas · Cartões

As regras de negócio foram validadas pelo Isaac em 17/12/2026 (documento v1.1).
