import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { FinancasService } from '../../services/financas.service';
import { reais } from '../../services/formato';
import { SeletorPessoa } from '../../shared/seletor-pessoa/seletor-pessoa';
import { SeletorCartao } from '../../shared/seletor-cartao/seletor-cartao';

type Modo = 'unico' | 'dividido' | 'estorno';

@Component({
  selector: 'app-novo-lancamento',
  imports: [FormsModule, SeletorPessoa, SeletorCartao],
  templateUrl: './novo-lancamento.html',
  styleUrl: './novo-lancamento.css',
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
