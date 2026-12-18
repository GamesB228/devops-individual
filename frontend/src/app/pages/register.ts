import { Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-register',
  imports: [FormsModule],
  template: `
    <h2>Реєстрація</h2>
    <form class="form" (ngSubmit)="submit()">
      <label>Логін <input data-cy="reg-username" name="username" [(ngModel)]="username" required /></label>
      <label>Email <input data-cy="reg-email" type="email" name="email" [(ngModel)]="email" /></label>
      <label>Пароль (мін. 8 символів)
        <input data-cy="reg-password" type="password" name="password" [(ngModel)]="password" required />
      </label>
      @if (error()) { <p class="error" data-cy="reg-error">{{ error() }}</p> }
      <button class="btn" type="submit" data-cy="reg-submit">Створити акаунт</button>
    </form>
  `,
})
export class RegisterPage {
  readonly next = input<string>('/account');
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private router = inject(Router);
  protected username = '';
  protected email = '';
  protected password = '';
  protected error = signal('');

  submit(): void {
    this.api.register(this.username, this.email, this.password).subscribe({
      next: (r) => {
        this.auth.setSession(r.token, r.username);
        this.router.navigateByUrl(this.next() || '/account');
      },
      error: (e: HttpErrorResponse) =>
        this.error.set(Object.values(e.error ?? {}).flat().join(' ') || 'Помилка реєстрації'),
    });
  }
}
