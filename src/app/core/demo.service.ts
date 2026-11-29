import { Injectable, signal } from '@angular/core';
import { DEMO_KEY, isDemoMode } from './api-base';
import { TOKEN_KEY } from './auth/auth.service';

@Injectable({ providedIn: 'root' })
export class DemoService {
  readonly isDemo = signal(isDemoMode()).asReadonly();

  enter(): void {
    localStorage.setItem(DEMO_KEY, '1');
    localStorage.removeItem(TOKEN_KEY);
    window.location.assign('/login');
  }

  exit(): void {
    localStorage.removeItem(DEMO_KEY);
    localStorage.removeItem(TOKEN_KEY);
    window.location.assign('/');
  }
}
