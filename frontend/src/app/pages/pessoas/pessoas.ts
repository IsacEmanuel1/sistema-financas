import { Component, inject, signal } from '@angular/core';
import { FinancasService, Pessoa } from '../../services/financas.service';
import { ListaPessoas } from './lista-pessoas/lista-pessoas';
import { FormularioPessoa } from './formulario-pessoa/formulario-pessoa';

@Component({
  selector: 'app-pessoas',
  imports: [ListaPessoas, FormularioPessoa],
  templateUrl: './pessoas.html',
  styleUrl: './pessoas.css',
})
export class Pessoas {
  protected svc = inject(FinancasService);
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
