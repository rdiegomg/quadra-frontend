import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../core/i18n';
import { CountComponent } from '../../shared/count.component';
import { SeenDirective } from '../../shared/motion';
import { LANDING } from './landing.content';
import { bs } from './sample-circle';

const MAX = 500_000;
const STEP = 5_000;

/**
 * Tope de compensación. Cada compensación baja lo que te deben y lo que debés en el mismo monto,
 * así que nunca puede superar al menor de los dos.
 */
@Component({
  selector: 'app-ceiling',
  imports: [CountComponent, SeenDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="layout" appSeen>
      <div>
        <h2>{{ copy().title }}</h2>
        <p class="text">{{ copy().text }}</p>
        @for (f of fields(); track f.id) {
          <div class="field">
            <label [for]="f.id">{{ f.label }}</label>
            <output [for]="f.id">{{ f.shown }}</output>
            <input
              type="range"
              min="0"
              [max]="max"
              [step]="step"
              [id]="f.id"
              [value]="f.value"
              [attr.aria-valuetext]="f.shown"
              [style.--fill]="f.value / max"
              (input)="f.set($event)"
            />
          </div>
        }
      </div>

      <div class="result lead-panel night">
        <p class="label">{{ copy().atMost }}</p>
        <p class="amount"><app-count [value]="ceiling()" [duration]="420" /></p>
        <div class="bars" aria-hidden="true">
          @for (f of fields(); track f.id) {
            <span class="bar-name">{{ f.label }}</span>
            <div class="bar">
              <span class="whole" [style.transform]="'scaleX(' + f.value / max + ')'"></span>
              <span class="cancelled" [style.transform]="'scaleX(' + ceiling() / max + ')'"></span>
            </div>
          }
        </div>
        <dl>
          <div>
            <dt>{{ copy().stillOwed }}</dt>
            <dd>{{ left().receivable }}</dd>
          </div>
          <div>
            <dt>{{ copy().stillOwe }}</dt>
            <dd>{{ left().payable }}</dd>
          </div>
        </dl>
      </div>
    </div>
  `,
  styleUrl: './ceiling.component.css',
})
export class CeilingComponent {
  private readonly i18n = inject(I18nService);
  protected readonly copy = computed(() => LANDING[this.i18n.lang()].ceiling);

  protected readonly max = MAX;
  protected readonly step = STEP;
  private readonly receivable = signal(260_000);
  private readonly payable = signal(185_000);
  protected readonly ceiling = computed(() => Math.min(this.receivable(), this.payable()));

  protected readonly fields = computed(() =>
    [
      { id: 'te-deben', label: this.copy().owed, source: this.receivable },
      { id: 'debes', label: this.copy().owe, source: this.payable },
    ].map(({ id, label, source }) => ({
      id,
      label,
      value: source(),
      shown: bs(source(), this.i18n.lang()),
      set: (e: Event) => source.set(Number((e.target as HTMLInputElement).value)),
    })),
  );

  protected readonly left = computed(() => ({
    receivable: bs(this.receivable() - this.ceiling(), this.i18n.lang()),
    payable: bs(this.payable() - this.ceiling(), this.i18n.lang()),
  }));
}
