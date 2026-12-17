import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FinancasService, Pessoa } from '../core/financas.service';
import { reais } from '../core/formato';

@Component({
  selector: 'app-pessoas',
  imports: [FormsModule],
  template: `
    <h1>Pessoas</h1>
    <p class="sub">Quem divide o cartão. Só o nome — essas pessoas não usam o sistema, você lança tudo.</p>
    <div class="card">
      <table>
        <thead><tr><th>Nome</th><th class="num">Total do mês</th>
          <th class="num">Comprometido futuro</th><th></th></tr></thead>
        <tbody>
          @for (p of svc.pessoas(); track p.id) {
            <tr>
              <td>{{ p.nome }}</td>
              <td class="num">{{ reais(svc.totalPessoaMes(p.id, mes)) }}</td>
              <td class="num">{{ reais(svc.totalComprometido(p.id)) }}</td>
              <td style="white-space:nowrap">
                <button class="pequeno secundario" (click)="editar(p)">Editar</button>
                <button class="pequeno perigo" (click)="excluir(p)">Excluir</button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
    <div class="card formulario" style="margin-top:1.25rem">
      <h2>{{ editando() ? 'Editar pessoa' : 'Nova pessoa' }}</h2>
      <label>Nome</label>
      <input [(ngModel)]="nome" placeholder="Ex.: Maria Isabel">
      @if (erro()) { <p class="erro">{{ erro() }}</p> }
      <div class="acoes">
        <button (click)="salvar()">{{ editando() ? 'Salvar' : 'Adicionar pessoa' }}</button>
        @if (editando()) { <button class="secundario" (click)="cancelar()">Cancelar</button> }
      </div>
    </div>
  `,
})
export class Pessoas {
  protected svc = inject(FinancasService);
  protected reais = reais;
  protected mes = this.svc.mesAtual();
  protected nome = '';
  protected editando = signal<Pessoa | null>(null);
  protected erro = signal('');

  editar(p: Pessoa): void { this.editando.set(p); this.nome = p.nome; }
  cancelar(): void { this.editando.set(null); this.nome = ''; }
  salvar(): void {
    if (!this.nome.trim()) { this.erro.set('Informe o nome.'); return; }
    const e = this.editando();
    if (e) this.svc.editarPessoa(e.id, this.nome.trim());
    else this.svc.adicionarPessoa(this.nome.trim());
    this.cancelar(); this.erro.set('');
  }
  excluir(p: Pessoa): void {
    if (confirm(`Excluir ${p.nome} do cadastro?`)) this.svc.excluirPessoa(p.id);
  }
}
