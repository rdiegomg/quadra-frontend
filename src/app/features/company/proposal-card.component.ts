import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MoneyPipe } from '../../core/format';
import { I18nService, TranslatePipe } from '../../core/i18n';
import { CountComponent } from '../../shared/count.component';
import { VotesRingComponent } from '../../shared/votes-ring.component';
import { InvoiceCut } from './accounts';

/** Una cuenta propia dentro de la propuesta: cómo está hoy, cuánto se cancela y cómo quedaría. */
export interface ProposalLine {
  owe: boolean;
  name: string;
  now: number;
  cut: number;
  after: number;
  invoices: InvoiceCut[];
}

/**
 * found: Quadra la detectó y todavía no se vota. mine: falta tu respuesta.
 * waiting: ya aceptaste y faltan otras.
 */
export type CardState = 'found' | 'mine' | 'waiting';

/** Lo primero que tiene que ver una empresa: cuánto puede cancelar y el botón para hacerlo. */
@Component({
  selector: 'app-proposal-card',
  imports: [CountComponent, MatIconModule, MoneyPipe, TranslatePipe, VotesRingComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'night lead-panel' },
  template: `
    <div class="offer">
      <h3>{{ (pays() ? 'dash.offer.can' : 'dash.offer.forgo') | t }}</h3>
      <p class="amount"><app-count [value]="amount()" [from]="from()" [currency]="currency()" /></p>
      <p class="how">{{ how() }}</p>
      @if (groups().length > 1) {
        <p class="note">{{ 'dash.note.same' | t }}</p>
      }
    </div>

    <table>
      <thead>
        <tr>
          <td></td>
          <th scope="col">{{ 'dash.net.now' | t }}</th>
          <th scope="col">{{ 'dash.net.cut' | t }}</th>
          <th scope="col">{{ 'dash.net.after' | t }}</th>
        </tr>
      </thead>
      @for (g of groups(); track $index) {
        <tbody>
          <tr class="group">
            <th scope="rowgroup" colspan="4">{{ g.title | t }}</th>
          </tr>
          @for (l of g.lines; track l.name) {
            <tr>
              <th scope="row">
                {{ l.name }}
                @for (i of l.invoices; track $index) {
                  @if (i.reference) {
                    <span
                      >{{ 'dash.invoice' | t: { ref: i.reference } }}
                      @if (l.invoices.length > 1) {
                        − {{ i.cut | money: currency() }}
                      }
                    </span>
                  }
                }
              </th>
              <td class="now" [attr.data-label]="'dash.net.now' | t">
                {{ l.now | money: currency() }}
              </td>
              <td class="cut" [attr.data-label]="'dash.net.cut' | t">
                − {{ l.cut | money: currency() }}
              </td>
              <td class="after" [attr.data-label]="'dash.net.after' | t">
                {{ l.after | money: currency() }}
              </td>
            </tr>
          }
        </tbody>
      }
    </table>

    <div class="foot">
      @if (state() === 'mine') {
        <div class="actions">
          <button type="button" class="q-btn" (click)="accept.emit()" [disabled]="busy()">
            {{ 'dash.accept' | t }}
          </button>
          <button
            type="button"
            class="q-btn q-btn--ghost"
            (click)="reject.emit()"
            [disabled]="busy()"
          >
            {{ 'dash.reject' | t }}
          </button>
        </div>
      } @else {
        <p class="state" aria-live="polite">
          @if (state() === 'waiting') {
            <mat-icon aria-hidden="true">check_circle</mat-icon>
          }
          {{ 'dash.state.' + state() | t }}
        </p>
      }
      @if (state() !== 'found') {
        <p class="votes">
          <app-votes-ring [total]="total()" [done]="done()" />
          {{ 'dash.votes' | t: { done: done(), total: total() } }}
        </p>
      }
    </div>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
      align-items: center;
      gap: clamp(24px, 3vw, 40px) clamp(24px, 5vw, 72px);
    }
    h3 {
      margin: 0;
      color: var(--q-muted);
      font-size: 1.0625rem;
      font-weight: 450;
    }
    .amount {
      margin: 6px 0 10px;
      color: var(--q-accent-text);
      font-size: clamp(2.375rem, 4.8vw, 4rem);
      font-weight: 560;
      letter-spacing: -0.055em;
      line-height: 1;
    }
    .how {
      max-width: 30ch;
      font-size: 1.1875rem;
      font-weight: 500;
      letter-spacing: -0.015em;
      line-height: 1.4;
      text-wrap: pretty;
    }
    .note {
      max-width: 40ch;
      margin-top: 10px;
      color: var(--q-muted);
      line-height: 1.45;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    th,
    td {
      padding: 12px 0 12px 18px;
      font-weight: 450;
      text-align: right;
      white-space: nowrap;
    }
    thead th {
      padding-block: 0 4px;
      color: var(--q-muted);
      font-size: 0.9375rem;
    }
    thead td {
      padding: 0;
    }
    tbody th {
      padding-left: 0;
      font-weight: 560;
      text-align: left;
      white-space: normal;
      line-height: 1.35;
    }
    tbody th span {
      display: block;
      color: var(--q-muted);
      font-size: 0.9375rem;
      font-weight: 450;
    }
    .group th {
      padding: 14px 0 0;
      color: var(--q-muted);
      font-weight: 450;
    }
    tbody {
      border-top: 1px solid var(--q-line);
    }
    .now {
      color: var(--q-muted);
    }
    .cut {
      color: var(--q-accent-text);
      font-weight: 560;
    }
    .after {
      font-size: 1.1875rem;
      font-weight: 580;
      letter-spacing: -0.02em;
    }
    .foot {
      grid-column: 1 / -1;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 14px 32px;
      padding-top: clamp(18px, 2vw, 28px);
      border-top: 1px solid var(--q-line);
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .state,
    .votes {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .state {
      min-height: 54px;
      font-size: 1.125rem;
      font-weight: 560;
    }
    .state mat-icon {
      color: var(--q-positive);
    }
    .votes {
      color: var(--q-muted);
    }
    .votes app-votes-ring {
      flex: none;
      width: 38px;
    }
    @media (max-width: 860px) {
      :host {
        grid-template-columns: minmax(0, 1fr);
      }
    }
    /* En un teléfono el nombre ocupa su propio renglón y los montos van debajo, cada uno con su título */
    @media (max-width: 520px) {
      table,
      tbody {
        display: block;
      }
      thead {
        display: none;
      }
      tr {
        display: grid;
        grid-template-columns: repeat(3, auto);
        justify-content: space-between;
        gap: 8px 12px;
        padding: 6px 0 16px;
      }
      .group {
        display: block;
        padding: 14px 0 0;
      }
      th,
      td,
      .group th {
        padding: 0;
        text-align: left;
      }
      tbody th {
        grid-column: 1 / -1;
      }
      td::before {
        content: attr(data-label);
        display: block;
        color: var(--q-muted);
        font-size: 0.875rem;
        font-weight: 450;
        letter-spacing: 0;
      }
      .actions {
        width: 100%;
      }
      .actions .q-btn {
        flex: 1;
      }
    }
  `,
})
export class ProposalCardComponent {
  private readonly i18n = inject(I18nService);

  readonly currency = input('BOB');
  readonly lines = input.required<ProposalLine[]>();
  readonly state = input.required<CardState>();
  readonly total = input.required<number>();
  readonly done = input.required<number>();
  readonly busy = input(false);
  readonly from = input<number>();
  readonly accept = output<void>();
  readonly reject = output<void>();

  /** La propuesta baja lo que debés. Si no, solo baja lo que te deben. */
  protected readonly pays = computed(() => this.lines().some((l) => l.owe));
  protected readonly amount = computed(() =>
    this.lines().reduce((t, l) => t + (l.owe === this.pays() ? l.cut : 0), 0),
  );
  protected readonly groups = computed(() =>
    [
      { title: 'dash.cut.owe', lines: this.lines().filter((l) => l.owe) },
      { title: 'dash.cut.collect', lines: this.lines().filter((l) => !l.owe) },
    ].filter((g) => g.lines.length > 0),
  );

  /** Qué deuda se cancela y con qué cuenta. */
  protected readonly how = computed(() => {
    const names = (owe: boolean) =>
      new Intl.ListFormat(this.i18n.lang()).format(
        this.lines()
          .filter((l) => l.owe === owe)
          .map((l) => l.name),
      );
    const values = { owe: names(true), collect: names(false) };
    if (!values.collect) return this.i18n.t('dash.how.owe', values);
    if (!values.owe) return this.i18n.t('dash.how.collect', values);
    return this.i18n.t('dash.how.both', values);
  });
}
