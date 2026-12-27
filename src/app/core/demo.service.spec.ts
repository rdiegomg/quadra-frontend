import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DEMO_KEY } from './api-base';
import { AuthService, TOKEN_KEY } from './auth/auth.service';
import { DemoService } from './demo.service';

describe('DemoService', () => {
  let http: HttpTestingController;
  let demo: DemoService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    demo = TestBed.inject(DemoService);
  });

  afterEach(() => localStorage.clear());

  const enterAs = (token: string) => {
    http.expectOne((r) => r.url.endsWith('/demo/start')).flush({ access_token: token });
    http
      .expectOne((r) => r.url.endsWith('/auth/me'))
      .flush({ id: 1, email: 'empresa', role: 'COMPANY' });
  };

  it('cada entrada abre una visita nueva', () => {
    demo.start().subscribe();
    enterAs('visita-1');
    expect(localStorage.getItem(TOKEN_KEY)).toBe('visita-1');

    demo.start().subscribe();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    enterAs('visita-2');
    expect(localStorage.getItem(TOKEN_KEY)).toBe('visita-2');
    expect(demo.isDemo()).toBe(true);
  });

  it('con un servidor sin actualizar entra con la empresa compartida', () => {
    localStorage.setItem(TOKEN_KEY, 'sesion-anterior');
    expect(demo.isDemo()).toBe(false);

    let done = false;
    demo.start().subscribe(() => (done = true));
    http
      .expectOne((r) => r.url.endsWith('/demo/start'))
      .flush(null, { status: 404, statusText: 'Not Found' });
    const login = http.expectOne((r) => r.url.endsWith('/auth/login'));
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    login.flush({ access_token: 'token-demo' });
    http
      .expectOne((r) => r.url.endsWith('/auth/me'))
      .flush({ id: 1, email: 'empresa', role: 'COMPANY' });

    expect(done).toBe(true);
    expect(demo.isDemo()).toBe(true);
    expect(localStorage.getItem(DEMO_KEY)).toBe('1');
    expect(localStorage.getItem(TOKEN_KEY)).toBe('token-demo');
    expect(TestBed.inject(AuthService).isAdmin()).toBe(false);
  });
});
