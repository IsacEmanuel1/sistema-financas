import { Component, inject, input, output } from '@angular/core';
import { FinancasService, Pessoa } from '../../../core/financas.service';
import { reais } from '../../../core/formato';

@Component({
  selector: 'app-lista-pessoas',
  templateUrl: './lista-pessoas.html',
  styleUrl: './lista-pessoas.css',
})
export class ListaPessoas {
  protected svc = inject(FinancasService);
  protected reais = reais;
  mes = input.required<string>();
  editar = output<Pessoa>();
  excluir = output<Pessoa>();
}
