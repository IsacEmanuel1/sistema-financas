import { Component, inject, input } from '@angular/core';
import { FinancasService, Pessoa } from '../../../core/financas.service';
import { reais } from '../../../core/formato';

@Component({
  selector: 'app-resumo-pessoa',
  templateUrl: './resumo-pessoa.html',
  styleUrl: './resumo-pessoa.css',
})
export class ResumoPessoa {
  protected svc = inject(FinancasService);
  protected reais = reais;
  pessoa = input.required<Pessoa>();
  mes = input.required<string>();
}
