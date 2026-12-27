import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { I18nService } from '../../core/i18n';
import { QuadraMarkComponent } from '../../shared/quadra-mark.component';
import { LANDING } from './landing.content';
import { CIRCLE, RESULT, bs } from './sample-circle';

/** El acta como la recibe la ferretería. Repite la estructura de ActaDialogComponent. */
@Component({
  selector: 'app-acta-sheet',
  imports: [QuadraMarkComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article>
      <header>
        <div>
          <h3>{{ copy().heading }}</h3>
          <p>
            AC-00001 <span>{{ copy().copy }}</span>
          </p>
        </div>
        <app-quadra-mark class="seal" />
      </header>
      <table>
        <thead>
          <tr>
            <th scope="col">{{ copy().debtor }}</th>
            <th scope="col">{{ copy().creditor }}</th>
            <th scope="col">{{ copy().before }}</th>
            <th scope="col">{{ copy().cancelled }}</th>
            <th scope="col">{{ copy().residual }}</th>
          </tr>
        </thead>
        <tbody>
          @for (r of rows(); track $index) {
            <tr>
              <td>{{ r.debtor }}</td>
              <td>{{ r.creditor }}</td>
              <td [attr.data-label]="copy().before">{{ r.before }}</td>
              <td [attr.data-label]="copy().cancelled">{{ r.cancelled }}</td>
              <td [attr.data-label]="copy().residual">{{ r.residual }}</td>
            </tr>
          }
        </tbody>
      </table>
      <p class="total">
        <span>{{ copy().total }}</span>
        <strong>{{ total() }}</strong>
      </p>
      <p class="clause">{{ copy().clause }}</p>
    </article>
  `,
  styles: `
    :host {
      display: block;
    }
    /* El papel es blanco en los dos temas */
    article {
      padding: clamp(24px, 3.4vw, 56px);
      border-radius: 4px;
      background: #fff;
      color: #17181c;
      box-shadow:
        0 2px 5px rgb(23 24 28 / 0.14),
        0 28px 56px -28px rgb(23 24 28 / 0.32);
    }
    header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 24px;
      margin-bottom: 28px;
    }
    .seal {
      flex: none;
      width: clamp(64px, 7vw, 92px);
      aspect-ratio: 1;
      --q-text: #17181c;
      --q-ground: #fff;
    }
    h3 {
      margin: 0;
      font-size: clamp(1.25rem, 2vw, 1.625rem);
      font-weight: 560;
      letter-spacing: -0.02em;
      line-height: 1.15;
    }
    header p {
      margin: 8px 0 0;
      color: #9b5031;
      font-weight: 560;
    }
    header span {
      margin-left: 10px;
      color: #58575c;
      font-weight: 450;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    th,
    td {
      padding: 12px 12px 12px 0;
      border-bottom: 1px solid #e2dfdc;
      text-align: left;
      white-space: nowrap;
    }
    th {
      color: #58575c;
      font-size: 0.875rem;
      font-weight: 550;
      line-height: 1.25;
      vertical-align: bottom;
      white-space: normal;
    }
    th:nth-child(n + 3),
    td:nth-child(n + 3) {
      padding-right: 0;
      padding-left: 12px;
      text-align: right;
    }
    td:nth-child(4) {
      color: #1c6a45;
      font-weight: 560;
    }
    .total {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: baseline;
      gap: 4px 20px;
      margin: 24px 0 0;
      font-weight: 560;
    }
    .total strong {
      font-size: clamp(1.75rem, 3vw, 2.5rem);
      font-weight: 560;
      letter-spacing: -0.03em;
    }
    .clause {
      max-width: 64ch;
      margin: 24px 0 0;
      color: #58575c;
      font-size: 0.9375rem;
      line-height: 1.5;
    }
    @media (max-width: 1180px) {
      th,
      td {
        font-size: 0.875rem;
      }
      th:nth-child(n + 3),
      td:nth-child(n + 3) {
        padding-left: 6px;
      }
    }
    @media (max-width: 640px) {
      thead {
        display: none;
      }
      tr {
        display: grid;
        grid-template-columns: auto 1fr;
        gap: 4px 6px;
        padding: 14px 0;
        border-bottom: 1px solid #e2dfdc;
      }
      td,
      td:nth-child(n + 3) {
        display: block;
        padding: 0;
        border: 0;
      }
      td:nth-child(-n + 2) {
        font-weight: 560;
      }
      td:nth-child(2)::before {
        content: '→ ';
      }
      td:nth-child(n + 3) {
        display: flex;
        grid-column: 1 / -1;
        justify-content: space-between;
      }
      td[data-label]::before {
        content: attr(data-label);
        color: #58575c;
        font-weight: 450;
      }
    }
  `,
})
export class ActaSheetComponent {
  private readonly i18n = inject(I18nService);
  private readonly content = computed(() => LANDING[this.i18n.lang()]);
  protected readonly copy = computed(() => this.content().acta);

  protected readonly rows = computed(() => {
    const lang = this.i18n.lang();
    const { companies } = this.content();
    return CIRCLE.filter((d) => d.debtor === 'hardware' || d.creditor === 'hardware').map((d) => ({
      debtor: companies[d.debtor],
      creditor: companies[d.creditor],
      before: bs(d.amount, lang),
      cancelled: bs(RESULT.perDebt, lang),
      residual: bs(d.amount - RESULT.perDebt, lang),
    }));
  });

  protected readonly total = computed(() => bs(RESULT.perDebt, this.i18n.lang()));
}
