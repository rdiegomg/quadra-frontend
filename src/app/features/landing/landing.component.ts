import { Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { DemoService } from '../../core/demo.service';
import { TranslatePipe } from '../../core/i18n';
import { ThemeService } from '../../core/theme.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-landing',
  imports: [RouterLink, MatButtonModule, MatIconModule, TranslatePipe],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.css',
})
export class LandingComponent {
  protected readonly auth = inject(AuthService);
  protected readonly theme = inject(ThemeService);
  protected readonly demo = inject(DemoService);
  readonly demoMode = environment.demoMode;

  readonly logoSrc = computed(() =>
    this.theme.isDark() ? 'assets/logo-dark.jpeg' : 'assets/logo-light.png',
  );

  readonly homeLink = computed(() =>
    this.auth.isAdmin() ? '/admin' : '/dashboard',
  );

  readonly chips = [
    'landing.chip1',
    'landing.chip2',
    'landing.chip3',
    'landing.chip4',
  ];

  readonly stats = [
    { valueKey: 'landing.stat1.v', labelKey: 'landing.stat1.l' },
    { valueKey: 'landing.stat2.v', labelKey: 'landing.stat2.l' },
    { valueKey: 'landing.stat3.v', labelKey: 'landing.stat3.l' },
    { valueKey: 'landing.stat4.v', labelKey: 'landing.stat4.l' },
  ];

  readonly benefits = [
    { icon: 'account_balance_wallet', titleKey: 'landing.b1.t', textKey: 'landing.b1.x' },
    { icon: 'handshake', titleKey: 'landing.b2.t', textKey: 'landing.b2.x' },
    { icon: 'gavel', titleKey: 'landing.b3.t', textKey: 'landing.b3.x' },
    { icon: 'lock', titleKey: 'landing.b4.t', textKey: 'landing.b4.x' },
  ];

  readonly steps = [
    { icon: 'upload_file', titleKey: 'landing.step1.t', textKey: 'landing.step1.x' },
    { icon: 'hub', titleKey: 'landing.step2.t', textKey: 'landing.step2.x' },
    { icon: 'notifications', titleKey: 'landing.step3.t', textKey: 'landing.step3.x' },
    { icon: 'card_membership', titleKey: 'landing.step4.t', textKey: 'landing.step4.x' },
  ];

  readonly sectorChips = [
    'landing.sector1',
    'landing.sector2',
    'landing.sector3',
    'landing.sector4',
    'landing.sector5',
  ];

  readonly diffs = [
    { icon: 'money_off', titleKey: 'landing.d1.t', textKey: 'landing.d1.x' },
    { icon: 'sell', titleKey: 'landing.d2.t', textKey: 'landing.d2.x' },
    { icon: 'support_agent', titleKey: 'landing.d3.t', textKey: 'landing.d3.x' },
    { icon: 'visibility_off', titleKey: 'landing.d4.t', textKey: 'landing.d4.x' },
  ];
}
