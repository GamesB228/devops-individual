import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { AccountPage } from './pages/account';
import { CartPage } from './pages/cart';
import { CatalogPage } from './pages/catalog';
import { CheckoutPage } from './pages/checkout';
import { LoginPage } from './pages/login';
import { ProductPage } from './pages/product';
import { RegisterPage } from './pages/register';

export const routes: Routes = [
  { path: '', component: CatalogPage, title: 'Каталог — ЕлектроШоп' },
  { path: 'product/:slug', component: ProductPage, title: 'Товар — ЕлектроШоп' },
  { path: 'cart', component: CartPage, title: 'Кошик — ЕлектроШоп' },
  { path: 'checkout', component: CheckoutPage, canActivate: [authGuard], title: 'Оформлення' },
  { path: 'login', component: LoginPage, title: 'Вхід' },
  { path: 'register', component: RegisterPage, title: 'Реєстрація' },
  { path: 'account', component: AccountPage, canActivate: [authGuard], title: 'Кабінет' },
  { path: '**', redirectTo: '' },
];
