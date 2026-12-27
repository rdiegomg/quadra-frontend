import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { apiError } from '../../core/api-error';
import { AuthService } from '../../core/auth/auth.service';
import { money } from '../../core/format';
import { I18nService, TranslatePipe } from '../../core/i18n';
import { Company, MyChain, Obligation } from '../../core/models';
import { AccountListComponent } from './account-list.component';
import { buildAccounts, cutInvoices, isOpen, ownActa, ownEdges } from './accounts';
import { ActaDialogComponent } from './acta-dialog.component';
import { BalanceComponent } from './balance.component';
import { CardState, ProposalCardComponent, ProposalLine } from './proposal-card.component';

/**
 * Panel de la empresa. Muestra solo cuentas propias: quién le debe, a quién le debe, cuánto se
 * cancela en cada una y cómo queda. De las demás empresas de una propuesta solo se ve cuántas son.
 */
@Component({
  selector: 'app-dashboard',
  imports: [
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatSnackBarModule,
    RouterLink,
    AccountListComponent,
    BalanceComponent,
    ProposalCardComponent,
    TranslatePipe,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly i18n = inject(I18nService);
  private readonly snack = inject(MatSnackBar);
  private readonly dialog = inject(MatDialog);

  readonly company = signal<Company | null>(null);
  private readonly data = signal<{
    receivable: Obligation[];
    payable: Obligation[];
    chains: MyChain[];
  } | null>(null);
  readonly loadError = signal(false);
  readonly responding = signal<number | null>(null);

  readonly chains = computed(() => this.data()?.chains ?? []);
  readonly accounts = computed(() => {
    const d = this.data();
    return d && buildAccounts(d.receivable, d.payable, d.chains);
  });

  protected readonly open = computed(() => this.chains().filter(isOpen));
  protected readonly closed = computed(() => this.chains().filter((c) => !isOpen(c)));

  constructor() {
    this.api.getMyCompany().subscribe((c) => this.company.set(c));
    this.reload();
  }

  private reload(): void {
    forkJoin({
      receivable: this.api.getObligations('receivable'),
      payable: this.api.getObligations('payable'),
      chains: this.api.getMyChains(),
    }).subscribe({
      next: (d) => this.data.set(d),
      error: () => this.loadError.set(true),
    });
  }

  respond(chain: MyChain, action: 'accept' | 'reject'): void {
    if (!chain.proposal_id || this.responding() !== null) return;
    this.responding.set(chain.proposal_id);
    this.api.respondToProposal(chain.proposal_id, action).subscribe({
      next: (state) => {
        this.responding.set(null);
        const key =
          action === 'accept'
            ? state.status === 'EXECUTED'
              ? 'dash.snackExecuted'
              : 'dash.snackAccepted'
            : 'dash.snackRejected';
        this.snack.open(this.i18n.t(key), 'OK', { duration: 5000 });
        this.reload();
      },
      error: (err) => {
        this.responding.set(null);
        this.snack.open(apiError(err, this.i18n.t('dash.snackError')), 'OK', {
          duration: 5000,
        });
        this.reload();
      },
    });
  }

  openActa(chain: MyChain): void {
    const me = this.auth.currentUser()?.company_id;
    if (!chain.proposal_id || !me) return;
    this.api.getActa(chain.proposal_id).subscribe((acta) => {
      this.dialog.open(ActaDialogComponent, {
        data: ownActa(acta, me),
        width: '720px',
        maxWidth: '94vw',
      });
    });
  }

  /** Tus cuentas dentro de la propuesta. Primero lo que debés: es lo que te resuelve. */
  protected linesOf(c: MyChain): ProposalLine[] {
    const lines = ownEdges(c).map((e) => {
      const owe = e.debtor_is_me;
      const name = owe ? e.creditor_label : e.debtor_label;
      const cut = Number(e.cancelled);
      const invoices = (owe ? this.data()?.payable : this.data()?.receivable)?.filter(
        (o) => (owe ? o.creditor : o.debtor).name === name && o.currency === c.currency,
      );
      return {
        owe,
        name,
        now: Number(e.balance),
        cut,
        after: Number(e.remainder),
        // Las ya cerradas no dicen a qué factura se aplicaron: eso queda en el acta.
        invoices: isOpen(c) ? cutInvoices(invoices ?? [], cut) : [],
      };
    });
    return lines.sort((a, b) => Number(b.owe) - Number(a.owe));
  }

  protected namesOf(c: MyChain): string {
    const names = new Set(this.linesOf(c).map((l) => l.name));
    return new Intl.ListFormat(this.i18n.lang()).format(names);
  }

  protected stateOf(c: MyChain): CardState {
    if (c.proposal_status === null) return 'found';
    return c.my_decision === 'ACCEPTED' ? 'waiting' : 'mine';
  }

  /** Lo que bajó tu deuda. Si la propuesta no la tocaba, lo que dejaste de cobrar. */
  protected headline(c: MyChain): string {
    const pays = Number(c.cancelled_amount) > 0;
    const did = c.proposal_status === 'EXECUTED';
    const key = pays ? (did ? 'paid' : 'pay') : did ? 'collected' : 'collect';
    return this.i18n.t(`dash.offer.${key}`, {
      amt: this.money(Number(c.cancelled_amount) || Number(c.receivable_forgone), c.currency),
    });
  }

  protected pastLine(l: ProposalLine, currency: string): string {
    return this.i18n.t(l.owe ? 'dash.past.owe' : 'dash.past.collect', {
      name: l.name,
      amt: this.money(l.cut, currency),
      left: this.money(l.after, currency),
    });
  }

  private money(amount: number, currency: string): string {
    return money(amount, this.i18n.lang(), currency);
  }
}
