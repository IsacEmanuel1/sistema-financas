import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="layout">
      <aside>
        <div class="logo">◉ Finanças</div>
        <nav>
          <a routerLink="/" routerLinkActive="ativo" [routerLinkActiveOptions]="{ exact: true }">Visão geral</a>
          <a routerLink="/lancamentos" routerLinkActive="ativo">Lançamentos</a>
          <a routerLink="/novo-lancamento" routerLinkActive="ativo">Novo lançamento</a>
          <a routerLink="/compra-parcelada" routerLinkActive="ativo">Compra parcelada</a>
          <a routerLink="/fatura" routerLinkActive="ativo">Fatura</a>
          <a routerLink="/comprometido" routerLinkActive="ativo">Comprometido futuro</a>
          <a routerLink="/pessoas" routerLinkActive="ativo">Pessoas</a>
          <a routerLink="/cartoes" routerLinkActive="ativo">Cartões</a>
        </nav>
      </aside>
      <main><router-outlet /></main>
    </div>
  `,
  styles: [`
    .layout { display: flex; min-height: 100vh; }
    aside { width: 230px; flex-shrink: 0; background: #0a111e; border-right: 1px solid var(--borda);
      padding: 1.25rem 1rem; }
    .logo { color: var(--ciano); font-size: 1.25rem; font-weight: 700; margin-bottom: 1.5rem;
      text-shadow: 0 0 12px rgba(34, 211, 238, .55); }
    nav { display: flex; flex-direction: column; gap: .25rem; }
    nav a { color: var(--muted); padding: .55rem .75rem; border-radius: 9px; font-size: .95rem; }
    nav a:hover { color: var(--texto); background: rgba(34, 211, 238, .07); }
    nav a.ativo { color: var(--ciano); background: rgba(34, 211, 238, .13);
      box-shadow: inset 2px 0 0 var(--ciano); }
    main { flex: 1; padding: 1.75rem; max-width: 1100px; }
    @media (max-width: 720px) {
      .layout { flex-direction: column; }
      aside { width: auto; border-right: none; border-bottom: 1px solid var(--borda); }
      nav { flex-direction: row; flex-wrap: wrap; }
      main { padding: 1.1rem; }
    }
  `],
})
export class App {}
