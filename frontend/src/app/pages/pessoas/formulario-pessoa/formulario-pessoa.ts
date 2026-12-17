import { Component, input, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-formulario-pessoa',
  imports: [FormsModule],
  templateUrl: './formulario-pessoa.html',
  styleUrl: './formulario-pessoa.css',
})
export class FormularioPessoa {
  nome = model.required<string>();
  editando = input(false);
  erro = input('');
  salvar = output<void>();
  cancelar = output<void>();
}
