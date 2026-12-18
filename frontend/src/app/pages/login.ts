import { Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  template: `
    <h2>Вхід</h2>
    <form class="form" (ngSubmit)="submit()">
      <label>Логін <input data-cy="username" name="username" [(ngModel)]="username" required /></label>
      <label>Пароль <input data-cy="password" type="password" name="password" [(ngModel)]="password" required /></label>
      @if (error()) { <p class="error" data-cy="login-error">{{ error() }}</p> }
      <button class="btn" type="submit" data-cy="login-submit">Увійти</button>
    </form>
    <p>Немає акаунта? <a routerLink="/register" [queryParams]="{ next: next() }">Зареєструватися</a></p>
  `,
})
export class LoginPage {
  readonly next = input<string>('/account');
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private router = inject(Router);
  protected username = '';
  protected password = '';
  protected error = signal('');

  submit(): void {
    this.api.login(this.username, this.password).subscribe({
      next: (r) => {
        this.auth.setSession(r.token, r.username);
        this.router.navigateByUrl(this.next() || '/account');
      },
      error: () => this.error.set('Невірний логін або пароль'),
    });
  }
}
