import { Component, inject, output } from '@angular/core';
import { FinancasService, CompraParcelada } from '../../../services/financas.service';
import { reais, nomeMes } from '../../../services/formato';

@Component({
  selector: 'app-lista-compras-parceladas',
  templateUrl: './lista-compras-parceladas.html',
  styleUrl: './lista-compras-parceladas.css',
})
export class ListaComprasParceladas {
  protected svc = inject(FinancasService);
  protected reais = reais;
  protected nomeMes = nomeMes;
  encerrar = output<CompraParcelada>();
  excluir = output<CompraParcelada>();
}
