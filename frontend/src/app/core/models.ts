export interface Category { id: number; name: string; slug: string; }
export interface Brand { id: number; name: string; }

export interface Product {
  id: number;
  name: string;
  slug: string;
  category: Category;
  brand: Brand;
  description: string;
  price: string;
  stock: number;
  image_url: string;
}

export interface Page<T> { count: number; next: string | null; previous: string | null; results: T[]; }

export interface CartItem { product: Product; quantity: number; }

export interface OrderLine { product: number; product_name: string; quantity: number; price: string; }

export interface Order {
  id: number;
  full_name: string;
  phone: string;
  address: string;
  status: string;
  status_display: string;
  total: string;
  payment_ref: string;
  created_at: string;
  lines: OrderLine[];
}

export interface ProductQuery {
  search?: string;
  category?: string;
  brand?: string;
  price_min?: number | null;
  price_max?: number | null;
  in_stock?: boolean;
  ordering?: string;
  page?: number;
}
