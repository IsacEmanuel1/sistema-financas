import { Component, inject, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FinancasService } from '../../services/financas.service';

@Component({
  selector: 'app-seletor-pessoa',
  imports: [FormsModule],
  templateUrl: './seletor-pessoa.html',
  styleUrl: './seletor-pessoa.css',
})
export class SeletorPessoa {
  protected svc = inject(FinancasService);
  rotulo = input('Pessoa');
  /** Texto da opção "todas" (valor 0). Vazio = sem essa opção. */
  opcaoTodas = input('');
  valor = model.required<number>();
}
