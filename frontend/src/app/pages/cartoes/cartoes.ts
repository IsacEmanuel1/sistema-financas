import { Component, inject, signal } from '@angular/core';
import { FinancasService, Cartao } from '../../services/financas.service';
import { CardCartao } from './card-cartao/card-cartao';
import { FormularioCartao } from './formulario-cartao/formulario-cartao';

@Component({
  selector: 'app-cartoes',
  imports: [CardCartao, FormularioCartao],
  templateUrl: './cartoes.html',
  styleUrl: './cartoes.css',
})
export class Cartoes {
  protected svc = inject(FinancasService);
  protected mes = this.svc.mesAtual();
  protected nome = '';
  protected limite = 0;
  protected diaFechamento = 28;
  protected diaVencimento = 5;
  protected editando = signal<Cartao | null>(null);
  protected erro = signal('');

  editar(c: Cartao): void {
    this.editando.set(c); this.nome = c.nome; this.limite = c.limite;
    this.diaFechamento = c.diaFechamento; this.diaVencimento = c.diaVencimento;
  }
  cancelar(): void {
    this.editando.set(null); this.nome = ''; this.limite = 0;
    this.diaFechamento = 28; this.diaVencimento = 5;
  }
  salvar(): void {
    if (!this.nome.trim()) { this.erro.set('Informe o nome do cartão.'); return; }
    if (!(this.limite > 0)) { this.erro.set('Informe o limite.'); return; }
    const dados = { nome: this.nome.trim(), limite: this.limite,
      diaFechamento: this.diaFechamento, diaVencimento: this.diaVencimento };
    const e = this.editando();
    if (e) this.svc.editarCartao(e.id, dados);
    else this.svc.adicionarCartao(dados);
    this.cancelar(); this.erro.set('');
  }
  excluir(c: Cartao): void {
    if (confirm(`Excluir o cartão ${c.nome}?`)) this.svc.excluirCartao(c.id);
  }
}
