import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FinancasService } from '../../services/financas.service';
import { reais, nomeMes } from '../../services/formato';
import { ResumoPessoa } from './resumo-pessoa/resumo-pessoa';
import { LancamentosRecentes } from './lancamentos-recentes/lancamentos-recentes';

@Component({
  selector: 'app-visao-geral',
  imports: [RouterLink, ResumoPessoa, LancamentosRecentes],
  templateUrl: './visao-geral.html',
  styleUrl: './visao-geral.css',
})
export class VisaoGeral {
  protected svc = inject(FinancasService);
  protected mes = this.svc.mesAtual();
  protected reais = reais;
  protected nomeMes = nomeMes;

  totalGeral(): number {
    return this.svc.lancamentosDoMes(this.mes).reduce((s, l) => s + l.valor, 0);
  }
  recentes() {
    return [...this.svc.lancamentosDoMes(this.mes)]
      .sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id).slice(0, 8);
  }
}
