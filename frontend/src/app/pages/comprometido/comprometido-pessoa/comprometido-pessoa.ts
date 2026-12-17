import { Component, inject, input } from '@angular/core';
import { FinancasService, Pessoa } from '../../../services/financas.service';
import { reais, nomeMes } from '../../../services/formato';

@Component({
  selector: 'app-comprometido-pessoa',
  templateUrl: './comprometido-pessoa.html',
  styleUrl: './comprometido-pessoa.css',
})
export class ComprometidoPessoa {
  protected svc = inject(FinancasService);
  protected reais = reais;
  protected nomeMes = nomeMes;
  pessoa = input.required<Pessoa>();
}
