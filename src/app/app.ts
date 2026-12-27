import { DOCUMENT } from '@angular/common';
import { Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { AuthService } from './core/auth/auth.service';
import { DemoService } from './core/demo.service';
import { I18nService, TranslatePipe } from './core/i18n';
import { ThemeService } from './core/theme.service';
import { QuadraMarkComponent } from './shared/quadra-mark.component';
import { QuadraWordmarkComponent } from './shared/quadra-wordmark.component';

interface NavItem {
  path: string;
  key: string;
  icon: string;
}

const GUIDE: NavItem = { path: '/guia', key: 'nav.guide', icon: 'menu_book' };

const DEMO: NavItem = { path: '/demo', key: 'nav.demo', icon: 'visibility' };

const ADMIN_NAV: NavItem[] = [
  { path: '/admin', key: 'nav.admin', icon: 'admin_panel_settings' },
  { path: '/admin/red', key: 'nav.network', icon: 'hub' },
  GUIDE,
];

const COMPANY_NAV: NavItem[] = [
  { path: '/dashboard', key: 'nav.company', icon: 'business' },
  { path: '/obligations', key: 'nav.obligations', icon: 'receipt_long' },
  { path: '/mi-red', key: 'nav.mynetwork', icon: 'lan' },
  GUIDE,
];

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatIconModule,
    MatMenuModule,
    TranslatePipe,
    QuadraMarkComponent,
    QuadraWordmarkComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly auth = inject(AuthService);
  protected readonly theme = inject(ThemeService);
  protected readonly i18n = inject(I18nService);
  protected readonly demo = inject(DemoService);
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects.split(/[?#]/)[0]),
    ),
    { initialValue: this.document.location?.pathname ?? '/' },
  );

  protected readonly links = computed<NavItem[]>(() => {
    if (!this.auth.isAuthenticated()) return [GUIDE, DEMO];
    return this.auth.isAdmin() ? ADMIN_NAV : COMPANY_NAV;
  });

  protected readonly homeLink = computed(() => {
    if (!this.auth.isAuthenticated()) return '/';
    return this.auth.isAdmin() ? '/admin' : '/dashboard';
  });

  /** La portada abre en negro y la barra es parte de ella. */
  protected readonly night = computed(() => this.url() === '/');

  constructor() {
    inject(MatIconRegistry).setDefaultFontSetClass('material-icons-outlined', 'mat-ligature-font');
    effect(() => {
      this.document.documentElement.lang = this.i18n.lang();
    });
  }

  protected skipToContent(event: Event): void {
    event.preventDefault();
    this.document.getElementById('contenido')?.focus();
  }
}
