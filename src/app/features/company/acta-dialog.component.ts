import { Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { Acta } from '../../core/models';
import { DayPipe, MoneyPipe } from '../../core/format';
import { I18nService, TranslatePipe } from '../../core/i18n';
import { QuadraMarkComponent } from '../../shared/quadra-mark.component';

@Component({
  selector: 'app-acta-dialog',
  imports: [MatDialogModule, MatButtonModule, MatIconModule, QuadraMarkComponent, DayPipe, MoneyPipe, TranslatePipe],
  template: `
    <div class="acta-doc">
      <div class="acta-head">
        <div>
          <h2>{{ 'acta.title' | t }}</h2>
          <p class="acta-date">
            <span class="acta-num">{{ data.acta_number }}</span>
            {{ 'acta.issued' | t: { date: (data.executed_at | day: dateFormat()) } }}
          </p>
          <p class="acta-date">{{ 'acta.copy' | t }}</p>
        </div>
        <app-quadra-mark class="seal" />
      </div>

      <h3>{{ 'acta.parties' | t }}</h3>
      <ul class="parties">
        @for (p of data.companies; track p.id) {
          <li>
            <strong>{{ p.name }}</strong>
            <span class="muted">{{ p.legal_type }} · NIT {{ p.nit }}</span>
          </li>
        }
      </ul>

      <h3>{{ 'acta.tranches' | t }}</h3>
      <div class="tranches-scroll">
      <table class="tranches">
        <thead>
          <tr>
            <th>{{ 'acta.col.debtor' | t }}</th>
            <th>{{ 'acta.col.creditor' | t }}</th>
            <th class="num">{{ 'acta.col.before' | t }}</th>
            <th class="num">{{ 'acta.col.cancelled' | t }}</th>
            <th class="num">{{ 'acta.col.residual' | t }}</th>
          </tr>
        </thead>
        <tbody>
          @for (tr of data.tranches; track $index) {
            <tr>
              <td>{{ tr.debtor_name }}</td>
              <td>{{ tr.creditor_name }}</td>
              <td class="num" [attr.data-label]="'acta.col.before' | t">{{ tr.balance_before | money: data.currency }}</td>
              <td class="num cancelled" [attr.data-label]="'acta.col.cancelled' | t">{{ tr.cancelled | money: data.currency }}</td>
              <td class="num" [attr.data-label]="'acta.col.residual' | t">{{ tr.residual | money: data.currency }}</td>
            </tr>
          }
        </tbody>
      </table>
      </div>

      <div class="acta-total">
        <span>{{ 'acta.total' | t }}</span>
        <strong>{{ data.total_cancelled | money: data.currency }}</strong>
      </div>

      <p class="acta-clause">
        {{ 'acta.clause' | t }}
      </p>
    </div>
    <mat-dialog-actions align="end">
      <button mat-button (click)="print()">
        <mat-icon>print</mat-icon> {{ 'acta.print' | t }}
      </button>
      <button mat-flat-button mat-dialog-close>{{ 'acta.close' | t }}</button>
    </mat-dialog-actions>
  `,
  styles: `
    .acta-doc {
      padding: clamp(20px, 4vw, 40px) clamp(20px, 4vw, 40px) 8px;
    }
    .acta-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 24px;
    }
    .seal {
      flex: none;
      width: 64px;
      animation: stamp 420ms var(--q-ease-out) 260ms both;
    }
    @keyframes stamp {
      from {
        opacity: 0;
        transform: scale(1.7) rotate(-24deg);
      }
    }
    h2 {
      margin: 0;
      font-size: clamp(1.5rem, 3vw, 2rem);
      font-weight: 560;
      letter-spacing: -0.04em;
      line-height: 1.2;
    }
    .acta-num {
      margin-right: 10px;
      color: var(--q-accent-text);
      font-weight: 560;
    }
    .acta-date {
      margin: 6px 0 0;
      color: var(--q-muted);
    }
    h3 {
      margin: 28px 0 8px;
      font-size: 1rem;
      font-weight: 560;
    }
    .parties {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 10px 24px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .parties strong {
      display: block;
      font-weight: 560;
    }
    .muted {
      color: var(--q-muted);
      font-size: 0.875rem;
    }
    .tranches-scroll {
      overflow-x: auto;
    }
    .tranches {
      width: 100%;
      min-width: 540px;
      border-collapse: collapse;
      font-size: 0.9375rem;
    }
    .tranches th {
      color: var(--q-muted);
      font-size: 0.875rem;
      font-weight: 560;
      text-align: left;
    }
    .tranches th,
    .tranches td {
      padding: 10px 12px 10px 0;
      border-bottom: 1px solid var(--q-line);
    }
    .tranches .num {
      padding-right: 0;
      padding-left: 16px;
      text-align: right;
      white-space: nowrap;
    }
    .cancelled {
      color: var(--q-positive);
      font-weight: 560;
    }
    .acta-total {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: baseline;
      gap: 4px 24px;
      margin-top: 20px;
      font-weight: 560;
    }
    .acta-total strong {
      font-size: clamp(1.75rem, 4vw, 2.5rem);
      font-weight: 560;
      letter-spacing: -0.05em;
      line-height: 1;
    }
    .acta-clause {
      max-width: 72ch;
      margin: 20px 0 0;
      color: var(--q-muted);
      font-size: 0.875rem;
      line-height: 1.5;
    }
    @media screen and (max-width: 640px) {
      .tranches {
        min-width: 0;
      }
      .tranches thead {
        display: none;
      }
      .tranches tr {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: 4px 6px;
        padding: 12px 0;
        border-bottom: 1px solid var(--q-line);
      }
      .tranches td {
        padding: 0;
        border: 0;
        font-weight: 560;
      }
      .tranches td:nth-child(2)::before {
        content: '→ ';
      }
      .tranches .num {
        display: flex;
        grid-column: 1 / -1;
        justify-content: space-between;
        padding: 0;
      }
      .tranches .num:not(.cancelled) {
        font-weight: 450;
      }
      .tranches .num::before {
        content: attr(data-label);
        color: var(--q-muted);
        font-weight: 450;
      }
    }
  `,
})
export class ActaDialogComponent {
  readonly data = inject<Acta>(MAT_DIALOG_DATA);

  private readonly i18n = inject(I18nService);

  protected readonly dateFormat = computed(() =>
    this.i18n.lang() === 'es' ? "d 'de' MMMM 'de' y, HH:mm" : 'MMMM d, y, HH:mm',
  );

  print(): void {
    window.print();
  }
}
