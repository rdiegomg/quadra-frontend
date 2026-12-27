import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MoneyPipe } from '../../core/format';
import { TranslatePipe } from '../../core/i18n';
import { Account } from './accounts';

/** Tu empresa al medio: a un lado quién te debe y al otro a quién le debés. */
@Component({
  selector: 'app-account-map',
  imports: [MoneyPipe, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (side of sides(); track side.css) {
      <section [class]="side.css">
        <h2>
          {{ side.title | t }}
          <strong>{{ side.total | money: currency() }}</strong>
        </h2>
        <ul>
          @for (a of side.accounts; track a.name) {
            <li>
              <span class="name">{{ a.name }}</span>
              <span class="amount">{{ a.balance | money: a.currency }}</span>
              @if (a.cancels > 0) {
                <span class="cancels">{{
                  side.cancels | t: { amt: (a.cancels | money: a.currency) }
                }}</span>
              }
            </li>
          } @empty {
            <li class="none">{{ side.empty | t }}</li>
          }
        </ul>
      </section>
    }
    <div class="me night">
      <strong>{{ name() }}</strong>
      <span>{{ (net() >= 0 ? 'dash.favor' : 'dash.against') | t }}</span>
      <b>{{ (net() < 0 ? -net() : net()) | money: currency() }}</b>
    </div>
  `,
  styles: `
    :host {
      --reach: clamp(28px, 4vw, 64px);
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 15rem) minmax(0, 1fr);
      grid-template-rows: auto auto;
      gap: 20px calc(var(--reach) * 2);
    }
    /* Los títulos comparten fila y las cuentas otra: así todo queda centrado con tu empresa */
    section {
      display: grid;
      grid-template-rows: subgrid;
      align-items: center;
    }
    .in {
      grid-area: 1 / 1 / 3;
    }
    .out {
      grid-area: 1 / 3 / 3;
    }
    .me {
      grid-area: 2 / 2;
      align-self: center;
    }
    h2 {
      margin: 0;
      color: var(--q-muted);
      font-size: 1rem;
      font-weight: 450;
      line-height: 1.3;
    }
    h2 strong {
      display: block;
      color: var(--q-text);
      font-size: 1.5rem;
      font-weight: 560;
      letter-spacing: -0.035em;
    }
    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      position: relative;
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 0 16px;
      padding: 14px 18px;
      border: 1px solid var(--q-line);
      border-radius: 14px;
      background: var(--q-panel);
      line-height: 1.4;
    }
    li + li {
      margin-top: 12px;
    }
    .name,
    .amount {
      font-weight: 560;
    }
    .cancels {
      grid-column: 1 / -1;
      color: var(--q-accent-text);
      font-size: 0.9375rem;
      font-weight: 560;
    }
    .none {
      display: block;
      color: var(--q-muted);
    }
    .me {
      position: relative;
      z-index: 1;
      display: grid;
      padding: 28px 20px;
      border-radius: 20px;
      text-align: center;
      line-height: 1.35;
    }
    :host-context(html.dark-theme) .me {
      background: var(--q-panel);
    }
    .me strong {
      font-size: 1.25rem;
      font-weight: 560;
      letter-spacing: -0.025em;
    }
    .me span {
      margin-top: 12px;
      color: var(--q-muted);
    }
    .me b {
      color: var(--q-accent-text);
      font-size: 1.5rem;
      font-weight: 560;
      letter-spacing: -0.035em;
    }

    /* Las flechas siguen a la deuda: de quien te debe a vos, y de vos a quien le debés */
    li:not(.none)::before,
    li:not(.none)::after,
    .me::before,
    .me::after {
      content: '';
      position: absolute;
      top: 50%;
      width: var(--reach);
      height: 2px;
      translate: 0 -50%;
      background: var(--q-line-strong);
    }
    .in li::before,
    .me::after {
      left: 100%;
    }
    .out li::before,
    .me::before {
      right: 100%;
    }
    .me::before,
    .out li:not(.none)::before {
      height: 12px;
      clip-path: polygon(
        0 5px,
        calc(100% - 10px) 5px,
        calc(100% - 10px) 0,
        100% 50%,
        calc(100% - 10px) 100%,
        calc(100% - 10px) 7px,
        0 7px
      );
    }
    /* El tramo vertical que junta todas las cuentas de un lado */
    li:not(.none)::after {
      top: -1px;
      bottom: -13px;
      width: 2px;
      height: auto;
      translate: none;
    }
    .in li::after {
      left: calc(100% + var(--reach) - 1px);
    }
    .out li::after {
      right: calc(100% + var(--reach) - 1px);
    }
    li:not(.none):first-child::after {
      top: calc(50% - 1px);
    }
    li:not(.none):last-child::after {
      bottom: calc(50% - 1px);
    }

    @media (max-width: 900px) {
      :host {
        display: flex;
        flex-direction: column;
        gap: 40px;
      }
      .me {
        align-self: stretch;
      }
      section {
        display: block;
      }
      .out {
        order: 1;
      }
      h2 {
        margin-bottom: 12px;
      }
      li:not(.none)::before,
      li:not(.none)::after {
        display: none;
      }
      .me::before,
      .me::after {
        right: auto;
        left: 50%;
        width: 12px;
        height: 32px;
        translate: -50%;
        clip-path: polygon(
          5px 0,
          7px 0,
          7px calc(100% - 10px),
          100% calc(100% - 10px),
          50% 100%,
          0 calc(100% - 10px),
          5px calc(100% - 10px)
        );
      }
      .me::before {
        top: auto;
        bottom: calc(100% + 4px);
      }
      .me::after {
        top: calc(100% + 4px);
      }
    }
  `,
})
export class AccountMapComponent {
  readonly name = input.required<string>();
  readonly currency = input('BOB');
  readonly receivable = input.required<Account[]>();
  readonly payable = input.required<Account[]>();

  protected readonly sides = computed(() => {
    const total = (list: Account[]) => list.reduce((t, a) => t + a.balance, 0);
    return [
      {
        css: 'in',
        title: 'dash.owedToYou',
        cancels: 'dash.stop.collect',
        empty: 'dash.empty.rec',
        accounts: this.receivable(),
        total: total(this.receivable()),
      },
      {
        css: 'out',
        title: 'dash.youOweAll',
        cancels: 'dash.stop.owe',
        empty: 'dash.empty.pay',
        accounts: this.payable(),
        total: total(this.payable()),
      },
    ];
  });
  protected readonly net = computed(() => this.sides()[0].total - this.sides()[1].total);
}
