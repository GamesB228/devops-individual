import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { Order } from '../core/models';
import { UahPipe } from '../core/uah.pipe';

@Component({
  selector: 'app-account',
  imports: [DatePipe, UahPipe],
  template: `
    <h2>Особистий кабінет: {{ auth.username() }}</h2>
    <button class="btn btn-light" data-cy="logout" (click)="logout()">Вийти</button>
    <h3>Історія замовлень</h3>
    @for (o of orders(); track o.id) {
      <div class="order" data-cy="order-row">
        <b>#{{ o.id }}</b> · {{ o.created_at | date: 'dd.MM.yyyy HH:mm' }} ·
        <span class="badge">{{ o.status_display }}</span> · {{ o.total | uah }}
        <ul>
          @for (l of o.lines; track l.product) {
            <li>{{ l.product_name }} × {{ l.quantity }}</li>
          }
        </ul>
      </div>
    } @empty {
      <p data-cy="no-orders">Замовлень ще немає</p>
    }
  `,
})
export class AccountPage implements OnInit {
  private api = inject(ApiService);
  private router = inject(Router);
  protected auth = inject(AuthService);
  protected orders = signal<Order[]>([]);

  ngOnInit(): void {
    this.api.orders().subscribe((page) => this.orders.set(page.results));
  }

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/');
  }
}
