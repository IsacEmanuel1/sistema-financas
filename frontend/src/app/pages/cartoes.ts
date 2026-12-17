import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FinancasService, Cartao } from '../core/financas.service';
import { reais } from '../core/formato';

@Component({
  selector: 'app-cartoes',
  imports: [FormsModule],
  template: `
    <h1>Cartões</h1>
    <p class="sub">Cartões cadastrados, com limite, fechamento e vencimento da fatura.</p>
    <div class="grade">
      @for (c of svc.cartoes(); track c.id) {
        <div class="card">
          <div class="rotulo">{{ c.nome }}</div>
          <div class="valor">{{ reais(svc.totalFatura(c.id, mes)) }}</div>
          <div class="detalhe">Fatura do mês · Limite {{ reais(c.limite) }}<br>
            Fecha dia {{ c.diaFechamento }} · Vence dia {{ c.diaVencimento }}</div>
          <div class="acoes">
            <button class="pequeno secundario" (click)="editar(c)">Editar</button>
            <button class="pequeno perigo" (click)="excluir(c)">Excluir</button>
          </div>
        </div>
      }
    </div>
    <div class="card formulario" style="margin-top:1.25rem">
      <h2>{{ editando() ? 'Editar cartão' : 'Novo cartão' }}</h2>
      <label>Nome do cartão</label>
      <input [(ngModel)]="nome" placeholder="Ex.: Nubank">
      <div class="linha">
        <div><label>Limite (R$)</label>
          <input type="number" step="0.01" min="0" [(ngModel)]="limite"></div>
        <div><label>Dia de fechamento</label>
          <input type="number" min="1" max="31" [(ngModel)]="diaFechamento"></div>
        <div><label>Dia de vencimento</label>
          <input type="number" min="1" max="31" [(ngModel)]="diaVencimento"></div>
      </div>
      @if (erro()) { <p class="erro">{{ erro() }}</p> }
      <div class="acoes">
        <button (click)="salvar()">{{ editando() ? 'Salvar' : 'Adicionar cartão' }}</button>
        @if (editando()) { <button class="secundario" (click)="cancelar()">Cancelar</button> }
      </div>
    </div>
  `,
})
export class Cartoes {
  protected svc = inject(FinancasService);
  protected reais = reais;
  protected mes = this.svc.mesAtual();
  protected nome = '';
  protected limite = 0;
  protected diaFechamento = 28;
  protected diaVencimento = 5;
  protected editando = signal<Cartao | null>(null);
  protected erro = signal('');

  editar(c: Cartao): void {
    this.editando.set(c); this.nome = c.nome; this.limite = c.limite;
    this.diaFechamento = c.diaFechamento; this.diaVencimento = c.diaVencimento;
  }
  cancelar(): void {
    this.editando.set(null); this.nome = ''; this.limite = 0;
    this.diaFechamento = 28; this.diaVencimento = 5;
  }
  salvar(): void {
    if (!this.nome.trim()) { this.erro.set('Informe o nome do cartão.'); return; }
    if (!(this.limite > 0)) { this.erro.set('Informe o limite.'); return; }
    const dados = { nome: this.nome.trim(), limite: this.limite,
      diaFechamento: this.diaFechamento, diaVencimento: this.diaVencimento };
    const e = this.editando();
    if (e) this.svc.editarCartao(e.id, dados);
    else this.svc.adicionarCartao(dados);
    this.cancelar(); this.erro.set('');
  }
  excluir(c: Cartao): void {
    if (confirm(`Excluir o cartão ${c.nome}?`)) this.svc.excluirCartao(c.id);
  }
}
