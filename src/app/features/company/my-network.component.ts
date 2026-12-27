import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth/auth.service';
import { TranslatePipe } from '../../core/i18n';
import { AccountMapComponent } from './account-map.component';
import { Accounts, buildAccounts } from './accounts';

/** Las cuentas propias dibujadas: quién te debe, tu empresa y a quién le debés. */
@Component({
  selector: 'app-my-network',
  imports: [AccountMapComponent, MatButtonModule, RouterLink, TranslatePipe],
  templateUrl: './my-network.component.html',
  styleUrl: './my-network.component.css',
})
export class MyNetworkComponent {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);

  protected readonly name = computed(() => this.auth.currentUser()?.company_name ?? '');
  protected readonly loadError = signal(false);
  protected readonly accounts = signal<Accounts | null>(null);

  /** Un dibujo por moneda. */
  protected readonly maps = computed(() => {
    const acc = this.accounts();
    if (!acc) return [];
    return acc.nettings
      .map(({ currency }) => {
        const own = (list: Accounts['receivable']) => list.filter((a) => a.currency === currency);
        return { currency, receivable: own(acc.receivable), payable: own(acc.payable) };
      })
      .filter((m) => m.receivable.length + m.payable.length > 0);
  });

  constructor() {
    forkJoin({
      receivable: this.api.getObligations('receivable'),
      payable: this.api.getObligations('payable'),
      chains: this.api.getMyChains(),
    }).subscribe({
      next: (d) => this.accounts.set(buildAccounts(d.receivable, d.payable, d.chains)),
      error: () => this.loadError.set(true),
    });
  }
}
