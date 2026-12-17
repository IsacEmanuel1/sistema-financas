import { Component, inject, input, output } from '@angular/core';
import { FinancasService, Pessoa } from '../../../services/financas.service';
import { reais } from '../../../services/formato';

@Component({
  selector: 'app-card-pessoa-fatura',
  templateUrl: './card-pessoa-fatura.html',
  styleUrl: './card-pessoa-fatura.css',
})
export class CardPessoaFatura {
  protected svc = inject(FinancasService);
  protected reais = reais;
  pessoa = input.required<Pessoa>();
  cartaoId = input.required<number>();
  mes = input.required<string>();
  marcarPago = output<number>();
  desmarcar = output<number>();

  falta(): number {
    return Math.round((this.svc.totalPessoaMes(this.pessoa().id, this.mes(), this.cartaoId())
      - this.svc.pagoPessoaMes(this.pessoa().id, this.cartaoId(), this.mes())) * 100) / 100;
  }
}
