import { Component, inject } from '@angular/core';
import { FinancasService } from '../../services/financas.service';
import { ComprometidoPessoa } from './comprometido-pessoa/comprometido-pessoa';

@Component({
  selector: 'app-comprometido',
  imports: [ComprometidoPessoa],
  templateUrl: './comprometido.html',
  styleUrl: './comprometido.css',
})
export class Comprometido {
  protected svc = inject(FinancasService);
}
