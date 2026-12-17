import { Routes } from '@angular/router';
import { VisaoGeral } from './pages/visao-geral/visao-geral';
import { Lancamentos } from './pages/lancamentos/lancamentos';
import { NovoLancamento } from './pages/novo-lancamento/novo-lancamento';
import { CompraParcelada } from './pages/compra-parcelada/compra-parcelada';
import { Fatura } from './pages/fatura/fatura';
import { Comprometido } from './pages/comprometido/comprometido';
import { Pessoas } from './pages/pessoas/pessoas';
import { Cartoes } from './pages/cartoes/cartoes';

export const routes: Routes = [
  { path: '', component: VisaoGeral, title: 'Visão geral' },
  { path: 'lancamentos', component: Lancamentos, title: 'Lançamentos' },
  { path: 'novo-lancamento', component: NovoLancamento, title: 'Novo lançamento' },
  { path: 'compra-parcelada', component: CompraParcelada, title: 'Compra parcelada' },
  { path: 'fatura', component: Fatura, title: 'Fatura' },
  { path: 'comprometido', component: Comprometido, title: 'Comprometido futuro' },
  { path: 'pessoas', component: Pessoas, title: 'Pessoas' },
  { path: 'cartoes', component: Cartoes, title: 'Cartões' },
  { path: '**', redirectTo: '' },
];
