import { Component, OnInit, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { CartService } from '../core/cart.service';
import { Product } from '../core/models';
import { UahPipe } from '../core/uah.pipe';

@Component({
  selector: 'app-product',
  imports: [RouterLink, UahPipe],
  template: `
    <a routerLink="/">← До каталогу</a>
    @if (product(); as p) {
      <div class="product" data-cy="product-detail">
        <div class="thumb big">{{ p.category.name }}</div>
        <div>
          <h2 data-cy="product-name">{{ p.name }}</h2>
          <p class="muted">{{ p.brand.name }} · {{ p.category.name }}</p>
          <p>{{ p.description }}</p>
          <p class="price">{{ p.price | uah }}</p>
          <p class="muted">На складі: {{ p.stock }} шт.</p>
          @if (p.stock > 0) {
            <button class="btn" data-cy="add-to-cart" (click)="add(p)">Додати в кошик</button>
            @if (added()) { <span class="ok" data-cy="added">Додано!</span> }
          }
        </div>
      </div>
    } @else if (notFound()) {
      <p class="error">Товар не знайдено</p>
    }
  `,
})
export class ProductPage implements OnInit {
  readonly slug = input.required<string>();
  private api = inject(ApiService);
  private cart = inject(CartService);
  protected product = signal<Product | null>(null);
  protected notFound = signal(false);
  protected added = signal(false);

  ngOnInit(): void {
    this.api.product(this.slug()).subscribe({
      next: (p) => this.product.set(p),
      error: () => this.notFound.set(true),
    });
  }

  add(p: Product): void {
    this.cart.add(p);
    this.added.set(true);
  }
}
