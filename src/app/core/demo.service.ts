import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, switchMap, throwError } from 'rxjs';
import { DEMO_KEY, isDemoMode } from './api-base';
import { AuthService, TOKEN_KEY } from './auth/auth.service';
import { User } from './models';

/** Empresa de muestra, compartida por todos. Solo existe en el servidor de demostración. */
const COMPANY: [email: string, password: string] = ['sofia@quadra.com', 'demo1234'];

@Injectable({ providedIn: 'root' })
export class DemoService {
  private readonly auth = inject(AuthService);

  private readonly active = signal(isDemoMode());
  readonly isDemo = this.active.asReadonly();

  /** Cambia al servidor de demostración y abre una visita nueva, siempre desde cero. */
  start(): Observable<User> {
    localStorage.setItem(DEMO_KEY, '1');
    localStorage.removeItem(TOKEN_KEY);
    this.active.set(true);
    return this.auth.startDemo().pipe(
      // Un servidor sin actualizar no tiene visitas propias: ahí se entra con la empresa compartida.
      catchError((e: HttpErrorResponse) =>
        e.status === 404 ? this.auth.login(...COMPANY) : throwError(() => e),
      ),
      switchMap(() => this.auth.loadCurrentUser()),
    );
  }

  exit(): void {
    localStorage.removeItem(DEMO_KEY);
    localStorage.removeItem(TOKEN_KEY);
    window.location.assign('/');
  }
}
