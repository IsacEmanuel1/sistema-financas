import { Component, inject, input, output } from '@angular/core';
import { FinancasService, Lancamento } from '../../../services/financas.service';
import { reais, dataBr } from '../../../services/formato';

@Component({
  selector: 'app-lista-lancamentos',
  templateUrl: './lista-lancamentos.html',
  styleUrl: './lista-lancamentos.css',
})
export class ListaLancamentos {
  protected svc = inject(FinancasService);
  protected reais = reais;
  protected dataBr = dataBr;
  lancamentos = input.required<Lancamento[]>();
  total = input.required<number>();
  editar = output<Lancamento>();
  excluir = output<Lancamento>();
}
