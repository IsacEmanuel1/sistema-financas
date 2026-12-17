import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FinancasService } from '../core/financas.service';
import { reais, nomeMes, dataBr } from '../core/formato';

@Component({
  selector: 'app-visao-geral',
  imports: [RouterLink],
  template: `
    <h1>Visão geral</h1>
    <p class="sub">{{ nomeMes(mes) }} — quanto cada pessoa gastou e o que já está comprometido.</p>
    <div class="grade">
      @for (p of svc.pessoas(); track p.id) {
        <div class="card">
          <div class="rotulo">{{ p.nome }} — total do mês</div>
          <div class="valor">{{ reais(svc.totalPessoaMes(p.id, mes)) }}</div>
          <div class="detalhe">Comprometido nos próximos meses: {{ reais(svc.totalComprometido(p.id)) }}</div>
        </div>
      }
      <div class="card">
        <div class="rotulo">Total geral do mês</div>
        <div class="valor">{{ reais(totalGeral()) }}</div>
        <div class="detalhe">Soma de todas as pessoas e cartões</div>
      </div>
    </div>
    <div class="acoes">
      <a class="btn" routerLink="/novo-lancamento">+ Novo lançamento</a>
      <a class="btn" routerLink="/compra-parcelada">+ Compra parcelada</a>
      <a class="btn" routerLink="/fatura">Ver fatura</a>
    </div>
    <div class="card" style="margin-top:1.25rem">
      <h2>Lançamentos recentes</h2>
      <table>
        <thead><tr><th>Data</th><th>Descrição</th><th>Pessoa</th><th>Cartão</th><th class="num">Valor</th></tr></thead>
        <tbody>
          @for (l of recentes(); track l.id) {
            <tr>
              <td>{{ dataBr(l.data) }}</td>
              <td>{{ l.descricao }}
                @if (l.tipo === 'parcela') { <span class="tag parcela">{{ l.parcelaAtual }}/{{ l.totalParcelas }}</span> }
                @if (l.tipo === 'estorno') { <span class="tag estorno">estorno</span> }
              </td>
              <td>{{ svc.pessoaNome(l.pessoaId) }}</td>
              <td>{{ svc.cartaoNome(l.cartaoId) }}</td>
              <td class="num" [class.negativo]="l.valor < 0">{{ reais(l.valor) }}</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class VisaoGeral {
  protected svc = inject(FinancasService);
  protected mes = this.svc.mesAtual();
  protected reais = reais; protected nomeMes = nomeMes; protected dataBr = dataBr;
  totalGeral(): number {
    return this.svc.lancamentosDoMes(this.mes).reduce((s, l) => s + l.valor, 0);
  }
  recentes() {
    return [...this.svc.lancamentosDoMes(this.mes)]
      .sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id).slice(0, 8);
  }
}
