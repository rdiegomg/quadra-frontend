import { ViewportScroller } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n';
import { SeenDirective } from '../../shared/motion';
import { LANDING, fill } from '../landing/landing.content';
import { CIRCLE, RESULT, bs } from '../landing/sample-circle';
import { GUIDE } from './guide.content';

@Component({
  selector: 'app-guide',
  imports: [RouterLink, SeenDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './guide.component.html',
  styleUrl: './guide.component.css',
})
export class GuideComponent {
  private readonly i18n = inject(I18nService);
  protected readonly copy = computed(() => GUIDE[this.i18n.lang()]);

  protected readonly index = computed(() => {
    const c = this.copy();
    return [
      { id: 'problema', title: c.problem.title },
      { id: 'como-funciona', title: c.steps.title },
      { id: 'conceptos', title: c.concepts.title },
      { id: 'pantallas', title: c.tour.title },
      { id: 'privacidad', title: c.privacy.title },
      { id: 'preguntas', title: c.faq.title },
    ];
  });
  /** Sección que se está leyendo, para marcarla en el índice. */
  protected readonly reading = signal('problema');

  /** Las deudas del ejemplo a la misma escala, con la parte que se cancela en cada una. */
  protected readonly debts = computed(() => {
    const lang = this.i18n.lang();
    const { circle, companies } = LANDING[lang];
    const top = Math.max(...CIRCLE.map((d) => d.amount));
    return CIRCLE.map((d) => ({
      text: fill(circle.owes, {
        a: companies[d.debtor],
        b: companies[d.creditor],
        amount: bs(d.amount, lang),
      }),
      left: fill(this.copy().problem.left, { amount: bs(d.amount - RESULT.perDebt, lang) }),
      whole: (100 * d.amount) / top,
      cut: (100 * RESULT.perDebt) / top,
    }));
  });
  protected readonly perDebt = computed(() => bs(RESULT.perDebt, this.i18n.lang()));

  constructor() {
    // El encabezado es fijo: los saltos del índice tienen que frenar antes de quedar tapados.
    inject(ViewportScroller).setOffset([0, 96]);

    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (typeof IntersectionObserver !== 'function') return;
      const observer = new IntersectionObserver(
        (entries) => {
          const current = entries.find((e) => e.isIntersecting);
          if (current) this.reading.set(current.target.id);
        },
        { rootMargin: '-25% 0px -74% 0px' },
      );
      host.querySelectorAll('section[id]').forEach((s) => observer.observe(s));
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
