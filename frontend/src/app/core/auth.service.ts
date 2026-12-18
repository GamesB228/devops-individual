import { Injectable, computed, signal } from '@angular/core';

const TOKEN_KEY = 'shop_token';
const USER_KEY = 'shop_user';

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly token = signal<string | null>(read(TOKEN_KEY));
  readonly username = signal<string | null>(read(USER_KEY));
  readonly isLoggedIn = computed(() => !!this.token());

  setSession(token: string, username: string): void {
    this.token.set(token);
    this.username.set(username);
    try {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, username);
    } catch {
      /* storage unavailable */
    }
  }

  logout(): void {
    this.token.set(null);
    this.username.set(null);
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch {
      /* storage unavailable */
    }
  }
}
