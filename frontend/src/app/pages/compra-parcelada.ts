import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { FinancasService } from '../core/financas.service';
import { reais, nomeMes } from '../core/formato';

@Component({
  selector: 'app-compra-parcelada',
  imports: [FormsModule],
  template: `
    <h1>Compra parcelada</h1>
    <p class="sub">Cadastre uma vez: o sistema gera as parcelas dos próximos meses no nome de quem comprou.</p>
    <div class="card formulario">
      <label>Descrição</label>
      <input [(ngModel)]="descricao" placeholder="Ex.: Celular">
      <div class="linha">
        <div><label>Valor total (R$)</label>
          <input type="number" step="0.01" min="0" [(ngModel)]="valorTotal"></div>
        <div><label>Nº de parcelas</label>
          <input type="number" min="2" max="48" [(ngModel)]="numeroParcelas"></div>
        <div><label>Data da compra</label><input type="date" [(ngModel)]="data"></div>
      </div>
      <div class="linha">
        <div><label>Quem comprou</label>
          <select [(ngModel)]="pessoaId">
            @for (p of svc.pessoas(); track p.id) { <option [ngValue]="p.id">{{ p.nome }}</option> }
          </select></div>
        <div><label>Cartão</label>
          <select [(ngModel)]="cartaoId">
            @for (c of svc.cartoes(); track c.id) { <option [ngValue]="c.id">{{ c.nome }}</option> }
          </select></div>
      </div>
      @if (valorTotal > 0 && numeroParcelas >= 2) {
        <p class="ok">{{ numeroParcelas }}x de {{ reais(valorParcela()) }}
          (última de {{ reais(ultimaParcela()) }})</p>
      }
      @if (erro()) { <p class="erro">{{ erro() }}</p> }
      <div class="acoes"><button (click)="salvar()">Salvar compra parcelada</button></div>
    </div>

    <div class="card" style="margin-top:1.25rem">
      <h2>Compras parceladas cadastradas</h2>
      @if (svc.comprasParceladas().length === 0) { <p class="vazio">Nenhuma compra parcelada.</p> }
      @else {
        <table>
          <thead><tr><th>Descrição</th><th>Pessoa</th><th>Cartão</th><th class="num">Total</th>
            <th>Parcelas</th><th></th></tr></thead>
          <tbody>
            @for (c of svc.comprasParceladas(); track c.id) {
              <tr>
                <td>{{ c.descricao }} @if (c.encerrada) { <span class="tag estorno">encerrada</span> }</td>
                <td>{{ svc.pessoaNome(c.pessoaId) }}</td>
                <td>{{ svc.cartaoNome(c.cartaoId) }}</td>
                <td class="num">{{ reais(c.valorTotal) }}</td>
                <td>{{ c.numeroParcelas }}x desde {{ nomeMes(svc.mesDe(c.data)) }}</td>
                <td style="white-space:nowrap">
                  @if (!c.encerrada) {
                    <button class="pequeno secundario" (click)="encerrar(c.id, c.descricao)">Antecipar/cancelar</button>
                  }
                  <button class="pequeno perigo" (click)="excluir(c.id, c.descricao)">Excluir</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }
    </div>
  `,
})
export class CompraParcelada {
  protected svc = inject(FinancasService);
  private router = inject(Router);
  protected reais = reais; protected nomeMes = nomeMes;
  protected descricao = '';
  protected valorTotal = 0;
  protected numeroParcelas = 12;
  protected data = new Date().toISOString().slice(0, 10);
  protected pessoaId = this.svc.pessoas()[0]?.id ?? 0;
  protected cartaoId = this.svc.cartoes()[0]?.id ?? 0;
  protected erro = signal('');

  valorParcela(): number {
    return Math.round((this.valorTotal / this.numeroParcelas) * 100) / 100;
  }
  ultimaParcela(): number {
    return Math.round((this.valorTotal - this.valorParcela() * (this.numeroParcelas - 1)) * 100) / 100;
  }
  salvar(): void {
    if (!this.descricao.trim()) { this.erro.set('Informe a descrição.'); return; }
    if (!(this.valorTotal > 0)) { this.erro.set('O valor total precisa ser maior que zero.'); return; }
    if (this.numeroParcelas < 2) { this.erro.set('Informe pelo menos 2 parcelas.'); return; }
    if (!this.data || !this.pessoaId || !this.cartaoId) {
      this.erro.set('Data, pessoa e cartão são obrigatórios.'); return;
    }
    this.svc.adicionarCompraParcelada({
      descricao: this.descricao.trim(), valorTotal: this.valorTotal,
      numeroParcelas: this.numeroParcelas, pessoaId: this.pessoaId,
      cartaoId: this.cartaoId, data: this.data,
    });
    this.router.navigate(['/comprometido']);
  }
  encerrar(id: number, descricao: string): void {
    if (confirm(`Encerrar as parcelas futuras de "${descricao}"? As que já caíram ficam no histórico.`)) {
      this.svc.encerrarParcelasFuturas(id);
    }
  }
  excluir(id: number, descricao: string): void {
    if (confirm(`Excluir a compra "${descricao}" e todas as parcelas dela?`)) {
      this.svc.excluirCompraParcelada(id);
    }
  }
}
