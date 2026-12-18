import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { CartService } from '../core/cart.service';
import { Brand, Category, Product, ProductQuery } from '../core/models';
import { UahPipe } from '../core/uah.pipe';

@Component({
  selector: 'app-catalog',
  imports: [FormsModule, RouterLink, UahPipe],
  template: `
    <div class="catalog">
      <aside class="filters" data-cy="filters">
        <h3>Фільтри</h3>
        <label>Пошук
          <input data-cy="search" type="search" [(ngModel)]="query.search"
                 (keyup.enter)="apply()" placeholder="Назва або бренд" />
        </label>
        <label>Категорія
          <select data-cy="category" [(ngModel)]="query.category" (change)="apply()">
            <option value="">Усі</option>
            @for (c of categories(); track c.id) {
              <option [value]="c.slug">{{ c.name }}</option>
            }
          </select>
        </label>
        <label>Бренд
          <select data-cy="brand" [(ngModel)]="query.brand" (change)="apply()">
            <option value="">Усі</option>
            @for (b of brands(); track b.id) {
              <option [value]="b.name">{{ b.name }}</option>
            }
          </select>
        </label>
        <div class="row">
          <label>Ціна від <input data-cy="price-min" type="number" min="0" [(ngModel)]="query.price_min" /></label>
          <label>до <input data-cy="price-max" type="number" min="0" [(ngModel)]="query.price_max" /></label>
        </div>
        <label class="check">
          <input data-cy="in-stock" type="checkbox" [(ngModel)]="query.in_stock" (change)="apply()" />
          Лише в наявності
        </label>
        <label>Сортування
          <select data-cy="ordering" [(ngModel)]="query.ordering" (change)="apply()">
            <option value="">За назвою</option>
            <option value="price">Спочатку дешевші</option>
            <option value="-price">Спочатку дорожчі</option>
            <option value="-created_at">Новинки</option>
          </select>
        </label>
        <button class="btn" data-cy="apply" (click)="apply()">Застосувати</button>
        <button class="btn btn-light" data-cy="reset" (click)="reset()">Скинути</button>
      </aside>

      <section>
        <p class="muted" data-cy="count">Знайдено товарів: {{ count() }}</p>
        @if (error()) {
          <p class="error">{{ error() }}</p>
        }
        <div class="grid">
          @for (p of products(); track p.id) {
            <article class="card" data-cy="product-card">
              <div class="thumb">{{ p.category.name }}</div>
              <a [routerLink]="['/product', p.slug]" data-cy="product-link"><h4>{{ p.name }}</h4></a>
              <p class="muted">{{ p.brand.name }}</p>
              <p class="price">{{ p.price | uah }}</p>
              @if (p.stock > 0) {
                <button class="btn" data-cy="add-to-cart" (click)="cart.add(p)">У кошик</button>
              } @else {
                <span class="badge" data-cy="out-of-stock">Немає в наявності</span>
              }
            </article>
          } @empty {
            <p data-cy="empty">Нічого не знайдено</p>
          }
        </div>
        @if (pages() > 1) {
          <div class="pager">
            <button class="btn btn-light" [disabled]="page() === 1" (click)="go(page() - 1)">‹</button>
            <span>{{ page() }} / {{ pages() }}</span>
            <button class="btn btn-light" [disabled]="page() === pages()" (click)="go(page() + 1)">›</button>
          </div>
        }
      </section>
    </div>
  `,
})
export class CatalogPage implements OnInit {
  private api = inject(ApiService);
  protected cart = inject(CartService);

  protected query: ProductQuery = this.emptyQuery();
  protected products = signal<Product[]>([]);
  protected categories = signal<Category[]>([]);
  protected brands = signal<Brand[]>([]);
  protected count = signal(0);
  protected page = signal(1);
  protected pages = signal(1);
  protected error = signal('');

  ngOnInit(): void {
    this.api.categories().subscribe((c) => this.categories.set(c));
    this.api.brands().subscribe((b) => this.brands.set(b));
    this.load();
  }

  apply(): void {
    this.page.set(1);
    this.load();
  }

  reset(): void {
    this.query = this.emptyQuery();
    this.apply();
  }

  go(page: number): void {
    this.page.set(page);
    this.load();
  }

  private load(): void {
    this.error.set('');
    this.api.products({ ...this.query, page: this.page() }).subscribe({
      next: (res) => {
        this.products.set(res.results);
        this.count.set(res.count);
        this.pages.set(Math.max(1, Math.ceil(res.count / 12)));
      },
      error: () => this.error.set('Не вдалося завантажити каталог'),
    });
  }

  private emptyQuery(): ProductQuery {
    return { search: '', category: '', brand: '', price_min: null, price_max: null,
      in_stock: false, ordering: '' };
  }
}
