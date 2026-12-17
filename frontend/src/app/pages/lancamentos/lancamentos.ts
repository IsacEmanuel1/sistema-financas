import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FinancasService, Lancamento } from '../../services/financas.service';
import { reais } from '../../services/formato';
import { SeletorPessoa } from '../../shared/seletor-pessoa/seletor-pessoa';
import { SeletorCartao } from '../../shared/seletor-cartao/seletor-cartao';
import { ListaLancamentos } from './lista-lancamentos/lista-lancamentos';
import { FormularioEdicaoLancamento } from './formulario-edicao-lancamento/formulario-edicao-lancamento';

@Component({
  selector: 'app-lancamentos',
  imports: [FormsModule, RouterLink, SeletorPessoa, SeletorCartao,
    ListaLancamentos, FormularioEdicaoLancamento],
  templateUrl: './lancamentos.html',
  styleUrl: './lancamentos.css',
})
export class Lancamentos {
  protected svc = inject(FinancasService);
  protected filtroPessoa = 0;
  protected filtroCartao = 0;
  protected filtroMes = this.svc.mesAtual();
  protected editando = signal<Lancamento | null>(null);

  filtrados(): Lancamento[] {
    return this.svc.lancamentos()
      .filter(l => (!this.filtroPessoa || l.pessoaId === this.filtroPessoa)
        && (!this.filtroCartao || l.cartaoId === this.filtroCartao)
        && (!this.filtroMes || this.svc.mesDe(l.data) === this.filtroMes))
      .sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id);
  }
  totalFiltrado(): number { return this.filtrados().reduce((s, l) => s + l.valor, 0); }
  editar(l: Lancamento): void { this.editando.set({ ...l }); }
  salvarEdicao(): void {
    const e = this.editando(); if (!e) return;
    this.svc.editarLancamento(e.id, e);
    this.editando.set(null);
  }
  excluir(l: Lancamento): void {
    if (confirm(`Excluir "${l.descricao}" de ${reais(l.valor)}? O valor sai dos totais.`)) {
      this.svc.excluirLancamento(l.id);
    }
  }
}
