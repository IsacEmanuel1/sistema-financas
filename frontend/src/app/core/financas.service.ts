import { Injectable, signal } from '@angular/core';

export interface Pessoa { id: number; nome: string; }
export interface Cartao { id: number; nome: string; limite: number; diaFechamento: number; diaVencimento: number; }
export type TipoLancamento = 'avista' | 'parcela' | 'estorno';
export interface Lancamento {
  id: number; descricao: string; valor: number; data: string; // yyyy-mm-dd
  pessoaId: number; cartaoId: number; categoria?: string; tipo: TipoLancamento;
  compraParceladaId?: number; parcelaAtual?: number; totalParcelas?: number;
}
export interface CompraParcelada {
  id: number; descricao: string; valorTotal: number; numeroParcelas: number;
  pessoaId: number; cartaoId: number; data: string; encerrada?: boolean;
}
export interface Pagamento { id: number; pessoaId: number; cartaoId: number; mes: string; valor: number; data: string; }

/**
 * Serviço de dados em memória (front-end primeiro, sem back-end ainda).
 * Os métodos espelham as operações que depois serão chamadas HTTP
 * ao back-end Spring Boot — trocar a implementação aqui não exige
 * mudar as telas.
 */
@Injectable({ providedIn: 'root' })
export class FinancasService {
  readonly pessoas = signal<Pessoa[]>([]);
  readonly cartoes = signal<Cartao[]>([]);
  readonly lancamentos = signal<Lancamento[]>([]);
  readonly comprasParceladas = signal<CompraParcelada[]>([]);
  readonly pagamentos = signal<Pagamento[]>([]);
  private seq = 1000;
  private novoId(): number { return ++this.seq; }

  constructor() { this.semear(); }

  // ---------- consultas ----------
  pessoaNome(id: number): string { return this.pessoas().find(p => p.id === id)?.nome ?? '—'; }
  cartaoNome(id: number): string { return this.cartoes().find(c => c.id === id)?.nome ?? '—'; }
  mesDe(data: string): string { return data.slice(0, 7); }
  mesAtual(): string { return new Date().toISOString().slice(0, 7); }

  lancamentosDoMes(mes: string): Lancamento[] {
    return this.lancamentos().filter(l => this.mesDe(l.data) === mes);
  }
  totalPessoaMes(pessoaId: number, mes: string, cartaoId?: number): number {
    return this.lancamentosDoMes(mes)
      .filter(l => l.pessoaId === pessoaId && (cartaoId === undefined || l.cartaoId === cartaoId))
      .reduce((s, l) => s + l.valor, 0);
  }
  totalFatura(cartaoId: number, mes: string): number {
    return this.lancamentosDoMes(mes).filter(l => l.cartaoId === cartaoId)
      .reduce((s, l) => s + l.valor, 0);
  }
  /** Parcelas futuras (meses depois do atual) por pessoa, mês a mês. */
  comprometidoFuturo(pessoaId: number): { mes: string; valor: number }[] {
    const atual = this.mesAtual();
    const mapa = new Map<string, number>();
    for (const l of this.lancamentos()) {
      const mes = this.mesDe(l.data);
      if (l.pessoaId === pessoaId && l.tipo === 'parcela' && mes > atual) {
        mapa.set(mes, (mapa.get(mes) ?? 0) + l.valor);
      }
    }
    return [...mapa.entries()].sort().map(([mes, valor]) => ({ mes, valor }));
  }
  totalComprometido(pessoaId: number): number {
    return this.comprometidoFuturo(pessoaId).reduce((s, m) => s + m.valor, 0);
  }
  pagoPessoaMes(pessoaId: number, cartaoId: number, mes: string): number {
    return this.pagamentos()
      .filter(p => p.pessoaId === pessoaId && p.cartaoId === cartaoId && p.mes === mes)
      .reduce((s, p) => s + p.valor, 0);
  }

  // ---------- pessoas / cartões ----------
  adicionarPessoa(nome: string): void {
    this.pessoas.update(ps => [...ps, { id: this.novoId(), nome }]);
  }
  editarPessoa(id: number, nome: string): void {
    this.pessoas.update(ps => ps.map(p => p.id === id ? { ...p, nome } : p));
  }
  excluirPessoa(id: number): void {
    this.pessoas.update(ps => ps.filter(p => p.id !== id));
  }
  adicionarCartao(c: Omit<Cartao, 'id'>): void {
    this.cartoes.update(cs => [...cs, { ...c, id: this.novoId() }]);
  }
  editarCartao(id: number, c: Omit<Cartao, 'id'>): void {
    this.cartoes.update(cs => cs.map(x => x.id === id ? { ...c, id } : x));
  }
  excluirCartao(id: number): void {
    this.cartoes.update(cs => cs.filter(c => c.id !== id));
  }

  // ---------- lançamentos ----------
  adicionarLancamento(l: Omit<Lancamento, 'id'>): void {
    this.lancamentos.update(ls => [...ls, { ...l, id: this.novoId() }]);
  }
  /** Compra dividida metade/metade: um lançamento para cada pessoa (RN-LAN-06). */
  adicionarCompraDividida(descricao: string, valorTotal: number, data: string,
                          pessoaA: number, pessoaB: number, cartaoId: number, categoria?: string): void {
    const metade = Math.round((valorTotal / 2) * 100) / 100;
    const outra = Math.round((valorTotal - metade) * 100) / 100;
    this.adicionarLancamento({ descricao, valor: metade, data, pessoaId: pessoaA, cartaoId, categoria, tipo: 'avista' });
    this.adicionarLancamento({ descricao, valor: outra, data, pessoaId: pessoaB, cartaoId, categoria, tipo: 'avista' });
  }
  editarLancamento(id: number, dados: Partial<Lancamento>): void {
    this.lancamentos.update(ls => ls.map(l => l.id === id ? { ...l, ...dados } : l));
  }
  excluirLancamento(id: number): void {
    this.lancamentos.update(ls => ls.filter(l => l.id !== id));
  }

  // ---------- compras parceladas ----------
  adicionarCompraParcelada(c: Omit<CompraParcelada, 'id'>): void {
    const compra: CompraParcelada = { ...c, id: this.novoId() };
    this.comprasParceladas.update(cs => [...cs, compra]);
    this.gerarParcelas(compra);
  }
  /** RN-PAR-04: parcela arredondada p/ centavos; diferença na última. */
  private gerarParcelas(compra: CompraParcelada): void {
    const base = Math.round((compra.valorTotal / compra.numeroParcelas) * 100) / 100;
    const [ano, mes, dia] = compra.data.split('-').map(Number);
    const novas: Lancamento[] = [];
    for (let i = 0; i < compra.numeroParcelas; i++) {
      const valor = i === compra.numeroParcelas - 1
        ? Math.round((compra.valorTotal - base * (compra.numeroParcelas - 1)) * 100) / 100
        : base;
      const d = new Date(ano, mes - 1 + i, Math.min(dia, 28));
      novas.push({
        id: this.novoId(), descricao: compra.descricao, valor,
        data: d.toISOString().slice(0, 10), pessoaId: compra.pessoaId,
        cartaoId: compra.cartaoId, tipo: 'parcela', compraParceladaId: compra.id,
        parcelaAtual: i + 1, totalParcelas: compra.numeroParcelas,
      });
    }
    this.lancamentos.update(ls => [...ls, ...novas]);
  }
  /** RN-PAR-05: excluir a compra remove todas as parcelas. */
  excluirCompraParcelada(id: number): void {
    this.comprasParceladas.update(cs => cs.filter(c => c.id !== id));
    this.lancamentos.update(ls => ls.filter(l => l.compraParceladaId !== id));
  }
  /** RN-PAR-06: antecipação/cancelamento encerra parcelas futuras, mantém as já caídas. */
  encerrarParcelasFuturas(id: number): void {
    const atual = this.mesAtual();
    this.comprasParceladas.update(cs => cs.map(c => c.id === id ? { ...c, encerrada: true } : c));
    this.lancamentos.update(ls => ls.filter(l =>
      !(l.compraParceladaId === id && this.mesDe(l.data) > atual)));
  }

  // ---------- pagamentos da fatura ----------
  marcarPago(pessoaId: number, cartaoId: number, mes: string, valor: number): void {
    this.pagamentos.update(ps => [...ps, {
      id: this.novoId(), pessoaId, cartaoId, mes, valor,
      data: new Date().toISOString().slice(0, 10),
    }]);
  }
  desmarcarPago(pessoaId: number, cartaoId: number, mes: string): void {
    this.pagamentos.update(ps => ps.filter(p =>
      !(p.pessoaId === pessoaId && p.cartaoId === cartaoId && p.mes === mes)));
  }

  // ---------- dados de exemplo ----------
  private semear(): void {
    const hoje = new Date();
    const dia = (offsetMes: number, d: number) =>
      new Date(hoje.getFullYear(), hoje.getMonth() + offsetMes, Math.min(d, 28)).toISOString().slice(0, 10);
    this.pessoas.set([
      { id: 1, nome: 'Isaac' },
      { id: 2, nome: 'Maria Isabel' },
    ]);
    this.cartoes.set([
      { id: 1, nome: 'Nubank', limite: 5000, diaFechamento: 28, diaVencimento: 5 },
      { id: 2, nome: 'Inter', limite: 3000, diaFechamento: 20, diaVencimento: 27 },
    ]);
    const seed: Omit<Lancamento, 'id'>[] = [
      { descricao: 'Água mineral', valor: 6, data: dia(0, 3), pessoaId: 1, cartaoId: 1, categoria: 'Alimentação', tipo: 'avista' },
      { descricao: 'Pão na padaria', valor: 5, data: dia(0, 4), pessoaId: 1, cartaoId: 1, categoria: 'Alimentação', tipo: 'avista' },
      { descricao: 'Uber', valor: 9, data: dia(0, 5), pessoaId: 2, cartaoId: 1, categoria: 'Transporte', tipo: 'avista' },
      { descricao: 'Uber', valor: 14.5, data: dia(0, 9), pessoaId: 2, cartaoId: 1, categoria: 'Transporte', tipo: 'avista' },
      { descricao: 'Mercado', valor: 132.9, data: dia(0, 8), pessoaId: 1, cartaoId: 1, categoria: 'Mercado', tipo: 'avista' },
      { descricao: 'Farmácia', valor: 47.3, data: dia(0, 11), pessoaId: 2, cartaoId: 2, categoria: 'Saúde', tipo: 'avista' },
      { descricao: 'Estorno — compra cancelada', valor: -15, data: dia(0, 12), pessoaId: 2, cartaoId: 1, tipo: 'estorno' },
      { descricao: 'Lanche (dividido)', valor: 25, data: dia(0, 13), pessoaId: 1, cartaoId: 1, categoria: 'Alimentação', tipo: 'avista' },
      { descricao: 'Lanche (dividido)', valor: 25, data: dia(0, 13), pessoaId: 2, cartaoId: 1, categoria: 'Alimentação', tipo: 'avista' },
      { descricao: 'Assinatura streaming', valor: 34.9, data: dia(-1, 15), pessoaId: 1, cartaoId: 2, categoria: 'Assinaturas', tipo: 'avista' },
    ];
    for (const l of seed) this.adicionarLancamento(l);
    this.adicionarCompraParcelada({
      descricao: 'Celular', valorTotal: 500, numeroParcelas: 12,
      pessoaId: 2, cartaoId: 1, data: dia(-2, 10),
    });
    this.adicionarCompraParcelada({
      descricao: 'Teclado mecânico', valorTotal: 360, numeroParcelas: 6,
      pessoaId: 1, cartaoId: 2, data: dia(-1, 6),
    });
  }
}
