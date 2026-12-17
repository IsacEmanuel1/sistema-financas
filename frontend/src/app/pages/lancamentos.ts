import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FinancasService, Lancamento } from '../core/financas.service';
import { reais, dataBr } from '../core/formato';

@Component({
  selector: 'app-lancamentos',
  imports: [FormsModule, RouterLink],
  template: `
    <h1>Lançamentos</h1>
    <p class="sub">Todos os gastos lançados, com filtro por pessoa, cartão e mês.</p>
    <div class="filtros">
      <div><label>Pessoa</label>
        <select [(ngModel)]="filtroPessoa">
          <option [ngValue]="0">Todas</option>
          @for (p of svc.pessoas(); track p.id) { <option [ngValue]="p.id">{{ p.nome }}</option> }
        </select></div>
      <div><label>Cartão</label>
        <select [(ngModel)]="filtroCartao">
          <option [ngValue]="0">Todos</option>
          @for (c of svc.cartoes(); track c.id) { <option [ngValue]="c.id">{{ c.nome }}</option> }
        </select></div>
      <div><label>Mês</label><input type="month" [(ngModel)]="filtroMes"></div>
      <div style="align-self:end"><a class="btn" routerLink="/novo-lancamento">+ Novo lançamento</a></div>
    </div>
    <div class="card">
      @if (filtrados().length === 0) { <p class="vazio">Nenhum lançamento com esses filtros.</p> }
      @else {
        <table>
          <thead><tr><th>Data</th><th>Descrição</th><th>Pessoa</th><th>Cartão</th>
            <th class="num">Valor</th><th></th></tr></thead>
          <tbody>
            @for (l of filtrados(); track l.id) {
              <tr>
                <td>{{ dataBr(l.data) }}</td>
                <td>{{ l.descricao }}
                  @if (l.tipo === 'parcela') { <span class="tag parcela">parcela {{ l.parcelaAtual }}/{{ l.totalParcelas }}</span> }
                  @if (l.tipo === 'estorno') { <span class="tag estorno">estorno</span> }
                  @if (l.categoria) { <span class="tag">{{ l.categoria }}</span> }
                </td>
                <td>{{ svc.pessoaNome(l.pessoaId) }}</td>
                <td>{{ svc.cartaoNome(l.cartaoId) }}</td>
                <td class="num" [class.negativo]="l.valor < 0">{{ reais(l.valor) }}</td>
                <td style="white-space:nowrap">
                  <button class="pequeno secundario" (click)="editar(l)">Editar</button>
                  <button class="pequeno perigo" (click)="excluir(l)">Excluir</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
        <p class="detalhe" style="color:var(--muted)">Total filtrado: <strong>{{ reais(totalFiltrado()) }}</strong></p>
      }
    </div>
    @if (editando(); as e) {
      <div class="card formulario" style="margin-top:1.25rem">
        <h2>Editar lançamento</h2>
        <label>Descrição</label><input [(ngModel)]="e.descricao">
        <div class="linha">
          <div><label>Valor (R$)</label><input type="number" step="0.01" [(ngModel)]="e.valor"></div>
          <div><label>Data</label><input type="date" [(ngModel)]="e.data"></div>
        </div>
        <div class="linha">
          <div><label>Pessoa</label>
            <select [(ngModel)]="e.pessoaId">
              @for (p of svc.pessoas(); track p.id) { <option [ngValue]="p.id">{{ p.nome }}</option> }
            </select></div>
          <div><label>Cartão</label>
            <select [(ngModel)]="e.cartaoId">
              @for (c of svc.cartoes(); track c.id) { <option [ngValue]="c.id">{{ c.nome }}</option> }
            </select></div>
        </div>
        <div class="acoes">
          <button (click)="salvarEdicao()">Salvar</button>
          <button class="secundario" (click)="editando.set(null)">Cancelar</button>
        </div>
      </div>
    }
  `,
})
export class Lancamentos {
  protected svc = inject(FinancasService);
  protected reais = reais; protected dataBr = dataBr;
  protected filtroPessoa = 0;
  protected filtroCartao = 0;
  protected filtroMes = this.svc.mesAtual();
  protected editando = signal<Lancamento | null>(null);

  filtrados(): Lancamento[] {
    return this.svc.lancamentos()
      .filter(l => (!this.filtroPessoa || l.pessoaId === this.filtroPessoa)
        && (!this.filtroCartao || l.cartaoId === this.filtroCartao)
        && (!this.filtroMes || this.svc.mesDe(l.data) === this.filtroMes))
      .sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id);
  }
  totalFiltrado(): number { return this.filtrados().reduce((s, l) => s + l.valor, 0); }
  editar(l: Lancamento): void { this.editando.set({ ...l }); }
  salvarEdicao(): void {
    const e = this.editando(); if (!e) return;
    this.svc.editarLancamento(e.id, e);
    this.editando.set(null);
  }
  excluir(l: Lancamento): void {
    if (confirm(`Excluir "${l.descricao}" de ${reais(l.valor)}? O valor sai dos totais.`)) {
      this.svc.excluirLancamento(l.id);
    }
  }
}
