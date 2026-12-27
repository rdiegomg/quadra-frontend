import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { ApiService } from '../../core/api.service';
import { DayPipe, MoneyPipe, decimal, money, percent } from '../../core/format';
import { I18nService, TranslatePipe } from '../../core/i18n';
import { CountComponent } from '../../shared/count.component';
import {
  AdminProposal,
  Chain,
  Company,
  Cycle,
  NetworkStatistics,
  Obligation,
  ObligationStatus,
  SimulationResult,
} from '../../core/models';

interface TopRow {
  name: string;
  text: string;
  share: number;
}

@Component({
  selector: 'app-admin-dashboard',
  imports: [
    DatePipe,
    NgTemplateOutlet,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatTabsModule,
    MatTableModule,
    CountComponent,
    DayPipe,
    MoneyPipe,
    TranslatePipe,
  ],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css',
})
export class AdminDashboardComponent {
  private readonly api = inject(ApiService);
  protected readonly i18n = inject(I18nService);

  readonly stats = signal<NetworkStatistics | null>(null);
  readonly companies = signal<Company[]>([]);
  readonly cycles = signal<Cycle[]>([]);
  readonly chains = signal<Chain[]>([]);
  readonly openObligations = signal<Obligation[]>([]);
  readonly proposals = signal<AdminProposal[]>([]);
  readonly simulation = signal<SimulationResult | null>(null);
  readonly simulating = signal(false);
  readonly filterCompanyId = signal<number | null>(null);

  readonly filteredObligations = computed(() => {
    const f = this.filterCompanyId();
    const all = this.openObligations();
    if (f === null) return all;
    return all.filter((o) => o.debtor.id === f || o.creditor.id === f);
  });

  readonly companyColumns = ['name', 'nit', 'legal_type', 'sector'];
  readonly cycleColumns = ['cycle', 'length', 'volume', 'compensation'];
  readonly chainColumns = ['chain', 'length', 'volume', 'compensation', 'ends_in_cycle'];
  readonly obligationColumns = ['debtor', 'creditor', 'balance', 'due', 'status'];
  readonly proposalColumns = ['hProposal', 'hLength', 'hVotes', 'hAmount', 'hStatus', 'hDate'];

  constructor() {
    this.api.getNetworkStatistics().subscribe((s) => this.stats.set(s));
    this.api.getAdminCompanies().subscribe((c) => this.companies.set(c));
    this.api.getCycles().subscribe((c) => this.cycles.set(c));
    this.api.getOpenChains().subscribe((c) => this.chains.set(c));
    this.api.getAdminObligations().subscribe((o) => this.openObligations.set(o));
    this.api.getAdminProposals().subscribe((p) => this.proposals.set(p));
  }

  runSimulation(): void {
    this.simulating.set(true);
    this.api.runSimulation().subscribe({
      next: (r) => {
        this.simulation.set(r);
        this.simulating.set(false);
      },
      error: () => this.simulating.set(false),
    });
  }

  /** Filas de los tres rankings: la barra es proporcional al valor más alto de la lista. */
  protected topRows(list: { company_name: string; amount: string }[]): TopRow[] {
    const top = Math.max(...list.map((r) => this.asNumber(r.amount)), 1);
    return list.map((r) => ({
      name: r.company_name,
      text: money(this.asNumber(r.amount), this.i18n.lang()),
      share: (100 * this.asNumber(r.amount)) / top,
    }));
  }

  protected sectorRows(bySector: Record<string, number>): TopRow[] {
    const list = Object.entries(bySector).sort((a, b) => b[1] - a[1]);
    const top = Math.max(...list.map(([, n]) => n), 1);
    return list.map(([name, n]) => ({ name, text: String(n), share: (100 * n) / top }));
  }

  protected percent(value: string): string {
    return percent(this.asNumber(value), this.i18n.lang());
  }

  protected decimal(value: string): string {
    return decimal(this.asNumber(value), this.i18n.lang());
  }

  asNumber(value: string | undefined): number {
    return value ? parseFloat(value) : 0;
  }

  statusLabel(s: ObligationStatus): string {
    return this.i18n.t(`status.${s}`);
  }
}
