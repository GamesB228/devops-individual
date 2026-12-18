import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';
import { CartService } from './core/cart.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="header">
      <a routerLink="/" class="logo" data-cy="logo">⚡ ЕлектроШоп</a>
      <nav>
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Каталог</a>
        <a routerLink="/cart" routerLinkActive="active" data-cy="nav-cart">
          Кошик <span class="badge" data-cy="cart-count">{{ cart.count() }}</span>
        </a>
        @if (auth.isLoggedIn()) {
          <a routerLink="/account" routerLinkActive="active" data-cy="nav-account">{{ auth.username() }}</a>
        } @else {
          <a routerLink="/login" routerLinkActive="active" data-cy="nav-login">Увійти</a>
        }
      </nav>
    </header>
    <main class="container"><router-outlet /></main>
    <footer class="footer">© 2026 ЕлектроШоп · навчальний DevOps-проєкт</footer>
  `,
})
export class App {
  protected cart = inject(CartService);
  protected auth = inject(AuthService);
}
