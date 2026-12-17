import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Lancamento } from '../../../services/financas.service';
import { SeletorPessoa } from '../../../shared/seletor-pessoa/seletor-pessoa';
import { SeletorCartao } from '../../../shared/seletor-cartao/seletor-cartao';

@Component({
  selector: 'app-formulario-edicao-lancamento',
  imports: [FormsModule, SeletorPessoa, SeletorCartao],
  templateUrl: './formulario-edicao-lancamento.html',
  styleUrl: './formulario-edicao-lancamento.css',
})
export class FormularioEdicaoLancamento {
  /** Cópia editável do lançamento (a página salva no serviço). */
  lancamento = input.required<Lancamento>();
  salvar = output<void>();
  cancelar = output<void>();
}
