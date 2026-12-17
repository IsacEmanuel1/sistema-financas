import { Component, input, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-formulario-cartao',
  imports: [FormsModule],
  templateUrl: './formulario-cartao.html',
  styleUrl: './formulario-cartao.css',
})
export class FormularioCartao {
  nome = model.required<string>();
  limite = model.required<number>();
  diaFechamento = model.required<number>();
  diaVencimento = model.required<number>();
  editando = input(false);
  erro = input('');
  salvar = output<void>();
  cancelar = output<void>();
}
