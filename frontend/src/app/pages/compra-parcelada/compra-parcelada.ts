import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { FinancasService, CompraParcelada as Compra } from '../../services/financas.service';
import { reais } from '../../services/formato';
import { SeletorPessoa } from '../../shared/seletor-pessoa/seletor-pessoa';
import { SeletorCartao } from '../../shared/seletor-cartao/seletor-cartao';
import { ListaComprasParceladas } from './lista-compras-parceladas/lista-compras-parceladas';

@Component({
  selector: 'app-compra-parcelada',
  imports: [FormsModule, SeletorPessoa, SeletorCartao, ListaComprasParceladas],
  templateUrl: './compra-parcelada.html',
  styleUrl: './compra-parcelada.css',
})
export class CompraParcelada {
  protected svc = inject(FinancasService);
  private router = inject(Router);
  protected reais = reais;
  protected descricao = '';
  protected valorTotal = 0;
  protected numeroParcelas = 12;
  protected data = new Date().toISOString().slice(0, 10);
  protected pessoaId = this.svc.pessoas()[0]?.id ?? 0;
  protected cartaoId = this.svc.cartoes()[0]?.id ?? 0;
  protected erro = signal('');

  valorParcela(): number {
    return Math.round((this.valorTotal / this.numeroParcelas) * 100) / 100;
  }
  ultimaParcela(): number {
    return Math.round((this.valorTotal - this.valorParcela() * (this.numeroParcelas - 1)) * 100) / 100;
  }
  salvar(): void {
    if (!this.descricao.trim()) { this.erro.set('Informe a descrição.'); return; }
    if (!(this.valorTotal > 0)) { this.erro.set('O valor total precisa ser maior que zero.'); return; }
    if (this.numeroParcelas < 2) { this.erro.set('Informe pelo menos 2 parcelas.'); return; }
    if (!this.data || !this.pessoaId || !this.cartaoId) {
      this.erro.set('Data, pessoa e cartão são obrigatórios.'); return;
    }
    this.svc.adicionarCompraParcelada({
      descricao: this.descricao.trim(), valorTotal: this.valorTotal,
      numeroParcelas: this.numeroParcelas, pessoaId: this.pessoaId,
      cartaoId: this.cartaoId, data: this.data,
    });
    this.router.navigate(['/comprometido']);
  }
  encerrar(c: Compra): void {
    if (confirm(`Encerrar as parcelas futuras de "${c.descricao}"? As que já caíram ficam no histórico.`)) {
      this.svc.encerrarParcelasFuturas(c.id);
    }
  }
  excluir(c: Compra): void {
    if (confirm(`Excluir a compra "${c.descricao}" e todas as parcelas dela?`)) {
      this.svc.excluirCompraParcelada(c.id);
    }
  }
}
