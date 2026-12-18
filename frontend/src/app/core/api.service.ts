import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Brand, Category, Order, Page, Product, ProductQuery } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private base = '/api';

  products(query: ProductQuery): Observable<Page<Product>> {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '' && value !== false) {
        params = params.set(key, String(value));
      }
    }
    return this.http.get<Page<Product>>(`${this.base}/products/`, { params });
  }

  product(slug: string): Observable<Product> {
    return this.http.get<Product>(`${this.base}/products/${slug}/`);
  }

  categories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.base}/categories/`);
  }

  brands(): Observable<Brand[]> {
    return this.http.get<Brand[]>(`${this.base}/brands/`);
  }

  login(username: string, password: string) {
    return this.http.post<{ token: string; username: string }>(`${this.base}/auth/login/`, {
      username,
      password,
    });
  }

  register(username: string, email: string, password: string) {
    return this.http.post<{ token: string; username: string }>(`${this.base}/auth/register/`, {
      username,
      email,
      password,
    });
  }

  createOrder(payload: {
    full_name: string;
    phone: string;
    address: string;
    items: { product: number; quantity: number }[];
  }): Observable<Order> {
    return this.http.post<Order>(`${this.base}/orders/`, payload);
  }

  pay(orderId: number, cardNumber: string): Observable<Order> {
    return this.http.post<Order>(`${this.base}/orders/${orderId}/pay/`, { card_number: cardNumber });
  }

  orders(): Observable<Page<Order>> {
    return this.http.get<Page<Order>>(`${this.base}/orders/`);
  }
}
