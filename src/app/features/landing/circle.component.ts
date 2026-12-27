import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { I18nService } from '../../core/i18n';
import { CountComponent } from '../../shared/count.component';
import { SeenDirective, prefersReducedMotion } from '../../shared/motion';
import { LANDING, fill } from './landing.content';
import { CIRCLE, Company, RESULT, bs } from './sample-circle';

const ICONS: Record<Company, string> = {
  builder: 'apartment',
  hardware: 'handyman',
  distributor: 'warehouse',
  carrier: 'local_shipping',
};

/** En unidades del dibujo, que mide 1000 de lado. */
const RADIUS = 330;
/** Grados que cada flecha deja libres a la salida y a la llegada, para no pisar a las empresas. */
const LEAVE = 22;
const ARRIVE = 25;

const point = (deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [500 + RADIUS * Math.cos(a), 500 + RADIUS * Math.sin(a)].map(Math.round);
};

/** La flecha de la deuda i: un cuarto de vuelta, de quien debe a quien cobra. */
function arrow(i: number) {
  const from = i * 90 + LEAVE;
  const to = (i + 1) * 90 - ARRIVE;
  const [x, y] = point(to);
  return {
    line: `M${point(from).join(' ')}A${RADIUS} ${RADIUS} 0 0 1 ${x} ${y}`,
    tip: `translate(${x} ${y}) rotate(${to})`,
  };
}

/** Cuatro deudas en círculo: el dibujo muestra quién le debe a quién y la tabla hace la cuenta. */
@Component({
  selector: 'app-circle',
  imports: [CountComponent, MatIconModule, SeenDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './circle.component.html',
  styleUrl: './circle.component.css',
})
export class CircleComponent {
  private readonly i18n = inject(I18nService);
  private readonly content = computed(() => LANDING[this.i18n.lang()]);
  protected readonly copy = computed(() => this.content().circle);

  protected readonly result = RESULT;
  protected readonly done = signal(false);
  /** La deuda señalada en la tabla, para encontrarla en el dibujo. */
  protected readonly active = signal<number | null>(null);
  protected readonly settle = computed(() =>
    fill(this.copy().settle, { perDebt: this.bs(RESULT.perDebt) }),
  );

  protected readonly debts = computed(() => {
    const { companies } = this.content();
    return CIRCLE.map((d, i) => ({
      ...arrow(i),
      icon: ICONS[d.debtor],
      debtor: companies[d.debtor],
      creditor: companies[d.creditor],
      amount: d.amount,
      after: d.amount - RESULT.perDebt,
      /** Qué parte de la deuda se cancela, para la barra. */
      share: RESULT.perDebt / d.amount,
    }));
  });

  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected bs(amount: number): string {
    return bs(amount, this.i18n.lang());
  }

  /** La primera vez se compensa solo, después de dar tiempo a leer cómo estaba. */
  protected play(): void {
    if (!prefersReducedMotion()) this.timer = setTimeout(() => this.done.set(true), 3800);
  }

  protected show(done: boolean): void {
    clearTimeout(this.timer);
    this.done.set(done);
  }
}
