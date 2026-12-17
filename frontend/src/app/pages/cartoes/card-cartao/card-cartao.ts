import { Component, inject, input, output } from '@angular/core';
import { FinancasService, Cartao } from '../../../core/financas.service';
import { reais } from '../../../core/formato';

@Component({
  selector: 'app-card-cartao',
  templateUrl: './card-cartao.html',
  styleUrl: './card-cartao.css',
})
export class CardCartao {
  protected svc = inject(FinancasService);
  protected reais = reais;
  cartao = input.required<Cartao>();
  mes = input.required<string>();
  editar = output<Cartao>();
  excluir = output<Cartao>();
}
