import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FinancasService } from '../../services/financas.service';
import { reais, nomeMes } from '../../services/formato';
import { SeletorCartao } from '../../shared/seletor-cartao/seletor-cartao';
import { CardPessoaFatura } from './card-pessoa-fatura/card-pessoa-fatura';

@Component({
  selector: 'app-fatura',
  imports: [FormsModule, SeletorCartao, CardPessoaFatura],
  templateUrl: './fatura.html',
  styleUrl: './fatura.css',
})
export class Fatura {
  protected svc = inject(FinancasService);
  protected reais = reais;
  protected nomeMes = nomeMes;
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
