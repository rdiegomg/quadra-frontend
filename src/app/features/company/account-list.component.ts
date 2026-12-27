import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DayPipe, MoneyPipe } from '../../core/format';
import { TranslatePipe } from '../../core/i18n';
import { CountComponent } from '../../shared/count.component';
import { Account } from './accounts';

/** Una columna de cuentas: con quién, cuánto, cuándo vence y cuánto baja con la propuesta. */
@Component({
  selector: 'app-account-list',
  imports: [CountComponent, DayPipe, MoneyPipe, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h3>{{ (owe() ? 'dash.youOweAll' : 'dash.owedToYou') | t }}</h3>
    @if (accounts().length === 0) {
      <p>{{ (owe() ? 'dash.empty.pay' : 'dash.empty.rec') | t }}</p>
    }
    <ul>
      @for (a of accounts(); track a.name + a.currency) {
        <li>
          <strong>{{ a.name }}</strong>
          <strong class="amount"><app-count [value]="a.balance" [currency]="a.currency" /></strong>
          <span [class.late]="a.overdue">{{
            (a.overdue ? 'dash.late' : 'dash.due') | t: { date: (a.due | day) }
          }}</span>
          @if (a.cancels > 0) {
            <p class="cut">
              <b>{{
                (owe() ? 'dash.stop.owe' : 'dash.stop.collect')
                  | t: { amt: (a.cancels | money: a.currency) }
              }}</b>
              <b>{{ 'dash.stop.left' | t: { amt: (a.remains | money: a.currency) } }}</b>
            </p>
          }
        </li>
      }
    </ul>
  `,
  styles: `
    :host {
      display: block;
      container-type: inline-size;
    }
    h3 {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 560;
      letter-spacing: -0.025em;
    }
    p {
      margin: 12px 0 0;
      color: var(--q-muted);
    }
    ul {
      margin: 8px 0 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 2px 20px;
      padding: 14px 0;
      border-top: 1px solid var(--q-line);
      line-height: 1.4;
    }
    strong {
      font-weight: 560;
    }
    .amount {
      font-size: 1.125rem;
      letter-spacing: -0.02em;
      text-align: right;
    }
    span {
      color: var(--q-muted);
      font-size: 0.9375rem;
    }
    .late {
      color: var(--q-danger);
    }
    .cut {
      grid-column: 1 / -1;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 0 20px;
      margin: 8px 0 0;
      padding: 9px 14px;
      border-radius: 10px;
      background: var(--q-tint);
    }
    b {
      color: var(--q-text);
      font-weight: 560;
    }
    b:first-child {
      color: var(--q-accent-text);
    }
  `,
})
export class AccountListComponent {
  /** Lo que debés. Si no, lo que te deben. */
  readonly owe = input(false);
  readonly accounts = input.required<Account[]>();
}
