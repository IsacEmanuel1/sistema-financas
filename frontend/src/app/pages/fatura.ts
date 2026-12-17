import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FinancasService } from '../core/financas.service';
import { reais, nomeMes } from '../core/formato';

@Component({
  selector: 'app-fatura',
  imports: [FormsModule],
  template: `
    <h1>Fatura</h1>
    <p class="sub">Total da fatura por cartão e quanto cada pessoa deve — e já pagou.</p>
    <div class="filtros">
      <div><label>Cartão</label>
        <select [(ngModel)]="cartaoId">
          @for (c of svc.cartoes(); track c.id) { <option [ngValue]="c.id">{{ c.nome }}</option> }
        </select></div>
      <div><label>Mês</label><input type="month" [(ngModel)]="mes"></div>
    </div>
    <div class="grade">
      <div class="card">
        <div class="rotulo">Total da fatura — {{ nomeMes(mes) }}</div>
        <div class="valor">{{ reais(svc.totalFatura(cartaoId, mes)) }}</div>
        <div class="detalhe">{{ svc.cartaoNome(cartaoId) }} · fechamento dia {{ cartao()?.diaFechamento }},
          vencimento dia {{ cartao()?.diaVencimento }}</div>
      </div>
      @for (p of svc.pessoas(); track p.id) {
        <div class="card">
          <div class="rotulo">{{ p.nome }}</div>
          <div class="valor">{{ reais(svc.totalPessoaMes(p.id, mes, cartaoId)) }}</div>
          <div class="detalhe">
            Já pagou: {{ reais(svc.pagoPessoaMes(p.id, cartaoId, mes)) }} ·
            Falta: {{ reais(falta(p.id)) }}
          </div>
          <div class="acoes">
            @if (falta(p.id) > 0) {
              <button class="pequeno" (click)="marcarPago(p.id)">Marcar como pago</button>
            } @else if (svc.pagoPessoaMes(p.id, cartaoId, mes) > 0) {
              <button class="pequeno secundario" (click)="desmarcar(p.id)">Desmarcar pagamento</button>
            }
          </div>
        </div>
      }
    </div>
    <p class="sub" style="margin-top:1rem">
      A soma dos totais de todas as pessoas é igual ao total da fatura.
      Se não bater com a fatura do banco, faltou lançar alguma compra.
    </p>
  `,
})
export class Fatura {
  protected svc = inject(FinancasService);
  protected reais = reais; protected nomeMes = nomeMes;
  protected cartaoId = this.svc.cartoes()[0]?.id ?? 0;
  protected mes = this.svc.mesAtual();

  cartao() { return this.svc.cartoes().find(c => c.id === this.cartaoId); }
  falta(pessoaId: number): number {
    return Math.round((this.svc.totalPessoaMes(pessoaId, this.mes, this.cartaoId)
      - this.svc.pagoPessoaMes(pessoaId, this.cartaoId, this.mes)) * 100) / 100;
  }
  marcarPago(pessoaId: number): void {
    this.svc.marcarPago(pessoaId, this.cartaoId, this.mes, this.falta(pessoaId));
  }
  desmarcar(pessoaId: number): void {
    this.svc.desmarcarPago(pessoaId, this.cartaoId, this.mes);
  }
}
