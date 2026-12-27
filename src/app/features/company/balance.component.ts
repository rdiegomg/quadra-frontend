import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '../../core/i18n';
import { CountComponent } from '../../shared/count.component';

/** La cuenta básica de una empresa, escrita como cuenta: lo que te deben menos lo que debés. */
@Component({
  selector: 'app-balance',
  imports: [CountComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dl>
      <div>
        <dt>{{ 'dash.owedToYou' | t }}</dt>
        <dd><app-count [value]="owed()" [from]="from()" [currency]="currency()" /></dd>
      </div>
      <div>
        <dt>{{ 'dash.youOweAll' | t }}</dt>
        <dd><app-count [value]="owe()" [from]="from()" [currency]="currency()" /></dd>
      </div>
      <div>
        <dt>{{ (owed() >= owe() ? 'dash.favor' : 'dash.against') | t }}</dt>
        <dd><app-count [value]="abs(owed() - owe())" [from]="from()" [currency]="currency()" /></dd>
      </div>
    </dl>
  `,
  styles: `
    :host {
      display: block;
      container-type: inline-size;
    }
    dl {
      display: flex;
      gap: clamp(14px, 3cqi, 40px);
      margin: 0;
    }
    dt {
      color: var(--q-muted);
      line-height: 1.3;
    }
    dd,
    div::before {
      margin: 0;
      font-size: clamp(1.25rem, 3.4cqi, 2.375rem);
      font-weight: 560;
      letter-spacing: -0.045em;
      line-height: 1.25;
    }
    div {
      position: relative;
    }
    div + div {
      padding-left: calc(clamp(14px, 3cqi, 40px) + 0.7em);
    }
    div + div::before {
      content: '−' / '';
      position: absolute;
      bottom: 0;
      left: 0;
      color: var(--q-line-strong);
      font-weight: 450;
    }
    div + div:last-child::before {
      content: '=' / '';
    }
    /* Sin lugar para la cuenta en una línea, se escribe en renglones, como en papel */
    @container (max-width: 560px) {
      dl {
        display: block;
      }
      div {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 16px;
        padding: 10px 0 !important;
      }
      div + div::before {
        display: none;
      }
      div:last-child {
        border-top: 1px solid var(--q-line-strong);
      }
      div:last-child dt {
        color: var(--q-text);
        font-weight: 560;
      }
    }
  `,
})
export class BalanceComponent {
  readonly owed = input.required<number>();
  readonly owe = input.required<number>();
  readonly currency = input('BOB');
  /** Desde qué número arranca el conteo la primera vez. */
  readonly from = input<number>();
  protected readonly abs = Math.abs;
}
