import { Component, inject, input } from '@angular/core';
import { FinancasService, Lancamento } from '../../../core/financas.service';
import { reais, dataBr } from '../../../core/formato';

@Component({
  selector: 'app-lancamentos-recentes',
  templateUrl: './lancamentos-recentes.html',
  styleUrl: './lancamentos-recentes.css',
})
export class LancamentosRecentes {
  protected svc = inject(FinancasService);
  protected reais = reais;
  protected dataBr = dataBr;
  lancamentos = input.required<Lancamento[]>();
}
