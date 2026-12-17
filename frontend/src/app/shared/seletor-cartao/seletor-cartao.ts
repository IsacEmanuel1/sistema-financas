import { Component, inject, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FinancasService } from '../../services/financas.service';

@Component({
  selector: 'app-seletor-cartao',
  imports: [FormsModule],
  templateUrl: './seletor-cartao.html',
  styleUrl: './seletor-cartao.css',
})
export class SeletorCartao {
  protected svc = inject(FinancasService);
  rotulo = input('Cartão');
  /** Texto da opção "todos" (valor 0). Vazio = sem essa opção. */
  opcaoTodos = input('');
  valor = model.required<number>();
}
