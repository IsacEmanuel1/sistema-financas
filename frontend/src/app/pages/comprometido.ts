import { Component, inject } from '@angular/core';
import { FinancasService } from '../core/financas.service';
import { reais, nomeMes } from '../core/formato';

@Component({
  selector: 'app-comprometido',
  template: `
    <h1>Comprometido futuro</h1>
    <p class="sub">Parcelas já agendadas nos próximos meses, por pessoa.</p>
    <div class="grade">
      @for (p of svc.pessoas(); track p.id) {
        <div class="card">
          <h2>{{ p.nome }}</h2>
          <div class="valor" style="font-size:1.4rem;font-weight:700">
            {{ reais(svc.totalComprometido(p.id)) }}</div>
          @if (svc.comprometidoFuturo(p.id).length === 0) {
            <p class="vazio">Nenhuma parcela futura.</p>
          } @else {
            <table>
              <thead><tr><th>Mês</th><th class="num">Parcelas</th></tr></thead>
              <tbody>
                @for (m of svc.comprometidoFuturo(p.id); track m.mes) {
                  <tr><td>{{ nomeMes(m.mes) }}</td><td class="num">{{ reais(m.valor) }}</td></tr>
                }
              </tbody>
            </table>
          }
        </div>
      }
    </div>
  `,
})
export class Comprometido {
  protected svc = inject(FinancasService);
  protected reais = reais; protected nomeMes = nomeMes;
}
