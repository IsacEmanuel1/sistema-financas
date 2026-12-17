import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { FinancasService } from '../core/financas.service';
import { reais } from '../core/formato';

type Modo = 'unico' | 'dividido' | 'estorno';

@Component({
  selector: 'app-novo-lancamento',
  imports: [FormsModule],
  template: `
    <h1>Novo lançamento</h1>
    <p class="sub">Gasto de uma pessoa, compra dividida metade/metade ou estorno do banco.</p>
    <div class="card formulario">
      <label>Tipo</label>
      <select [(ngModel)]="modo">
        <option value="unico">Gasto de uma pessoa</option>
        <option value="dividido">Compra dividida entre duas pessoas</option>
        <option value="estorno">Estorno do banco (valor negativo)</option>
      </select>
      <label>Descrição</label>
      <input [(ngModel)]="descricao" placeholder="Ex.: Uber, mercado, lanche">
      <div class="linha">
        <div><label>Valor total (R$)</label>
          <input type="number" step="0.01" min="0" [(ngModel)]="valor"></div>
        <div><label>Data</label><input type="date" [(ngModel)]="data"></div>
      </div>
      @if (modo === 'dividido') {
        <div class="linha">
          <div><label>Pessoa 1</label>
            <select [(ngModel)]="pessoaId">
              @for (p of svc.pessoas(); track p.id) { <option [ngValue]="p.id">{{ p.nome }}</option> }
            </select></div>
          <div><label>Pessoa 2</label>
            <select [(ngModel)]="pessoaBId">
              @for (p of svc.pessoas(); track p.id) { <option [ngValue]="p.id">{{ p.nome }}</option> }
            </select></div>
        </div>
        @if (valor > 0) {
          <p class="ok">Cada pessoa fica com {{ reais(valor / 2) }}.</p>
        }
      } @else {
        <label>Quem gastou</label>
        <select [(ngModel)]="pessoaId">
          @for (p of svc.pessoas(); track p.id) { <option [ngValue]="p.id">{{ p.nome }}</option> }
        </select>
      }
      <div class="linha">
        <div><label>Cartão</label>
          <select [(ngModel)]="cartaoId">
            @for (c of svc.cartoes(); track c.id) { <option [ngValue]="c.id">{{ c.nome }}</option> }
          </select></div>
        <div><label>Categoria (opcional)</label>
          <input [(ngModel)]="categoria" placeholder="Ex.: Transporte"></div>
      </div>
      @if (erro()) { <p class="erro">{{ erro() }}</p> }
      <div class="acoes"><button (click)="salvar()">Salvar lançamento</button></div>
    </div>
  `,
})
export class NovoLancamento {
  protected svc = inject(FinancasService);
  private router = inject(Router);
  protected reais = reais;
  protected modo: Modo = 'unico';
  protected descricao = '';
  protected valor = 0;
  protected data = new Date().toISOString().slice(0, 10);
  protected pessoaId = this.svc.pessoas()[0]?.id ?? 0;
  protected pessoaBId = this.svc.pessoas()[1]?.id ?? this.pessoaId;
  protected cartaoId = this.svc.cartoes()[0]?.id ?? 0;
  protected categoria = '';
  protected erro = signal('');

  salvar(): void {
    if (!this.descricao.trim()) { this.erro.set('Informe a descrição.'); return; }
    if (!(this.valor > 0)) { this.erro.set('O valor precisa ser maior que zero.'); return; }
    if (!this.data || !this.pessoaId || !this.cartaoId) {
      this.erro.set('Data, pessoa e cartão são obrigatórios.'); return;
    }
    if (this.modo === 'dividido') {
      if (this.pessoaId === this.pessoaBId) {
        this.erro.set('Escolha duas pessoas diferentes para dividir.'); return;
      }
      this.svc.adicionarCompraDividida(this.descricao.trim(), this.valor, this.data,
        this.pessoaId, this.pessoaBId, this.cartaoId, this.categoria.trim() || undefined);
    } else {
      this.svc.adicionarLancamento({
        descricao: this.descricao.trim(),
        valor: this.modo === 'estorno' ? -Math.abs(this.valor) : this.valor,
        data: this.data, pessoaId: this.pessoaId, cartaoId: this.cartaoId,
        categoria: this.categoria.trim() || undefined,
        tipo: this.modo === 'estorno' ? 'estorno' : 'avista',
      });
    }
    this.router.navigate(['/lancamentos']);
  }
}
