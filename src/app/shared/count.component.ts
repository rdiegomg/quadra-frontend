import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject, input, signal, untracked } from '@angular/core';
import { MoneyPipe } from '../core/format';
import { tween } from './motion';

/** Monto que corre hasta su nuevo valor cuando cambia, para que se note qué se movió y cuánto. */
@Component({
  selector: 'app-count',
  imports: [MoneyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `{{ shown() | money: currency() : decimals() }}`,
  styles: `
    :host {
      white-space: nowrap;
    }
  `,
})
export class CountComponent {
  readonly value = input.required<number, number | string | null | undefined>({
    transform: (v) => Number(v ?? 0),
  });
  readonly currency = input('BOB');
  readonly decimals = input(0);
  readonly duration = input(900);
  /** Valor inicial. Sin él, la primera vez se muestra el monto sin animar. */
  readonly from = input<number>();

  protected readonly shown = signal(0);
  private stop = () => {};
  private first = true;

  constructor() {
    effect(() => {
      const to = this.value();
      untracked(() => {
        this.stop();
        const from = this.first ? (this.from() ?? to) : this.shown();
        this.first = false;
        this.stop = tween(from, to, this.duration(), (v) => this.shown.set(v));
      });
    });
    inject(DestroyRef).onDestroy(() => this.stop());
  }
}
