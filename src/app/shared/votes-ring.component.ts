import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const RADIUS = 300;
const CENTER = 350;
/** Grados que quedan libres entre un arco y el siguiente (incluye las puntas redondeadas). */
const GAP = 23;

/** El anillo de la marca como contador: un arco por empresa, pintado cuando aceptó. */
@Component({
  selector: 'app-votes-ring',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 700 700" fill="none" stroke-width="62" stroke-linecap="round" aria-hidden="true">
      @for (arc of arcs(); track $index) {
        <path pathLength="1" [style.--i]="$index" [class.done]="$index < done()" [attr.d]="arc" />
      }
    </svg>
  `,
  styles: `
    :host {
      display: block;
    }
    svg {
      display: block;
      width: 100%;
    }
    path {
      stroke: var(--q-line);
      stroke-dasharray: 1 2;
      transition: stroke 240ms ease;
      animation: draw 520ms var(--q-ease-out) both;
      animation-delay: calc(var(--i) * 70ms);
    }
    @keyframes draw {
      from {
        stroke-dashoffset: 1;
        opacity: 0;
      }
    }
    .done {
      stroke: var(--q-orange);
    }
    :host(.complete) .done {
      stroke: var(--q-positive);
    }
  `,
  host: { '[class.complete]': 'total() > 0 && done() >= total()' },
})
export class VotesRingComponent {
  readonly total = input.required<number>();
  readonly done = input.required<number>();

  protected readonly arcs = computed(() => {
    const step = 360 / Math.max(1, this.total());
    const point = (deg: number) => {
      const rad = (deg * Math.PI) / 180;
      return `${(CENTER + RADIUS * Math.cos(rad)).toFixed(1)} ${(CENTER + RADIUS * Math.sin(rad)).toFixed(1)}`;
    };
    return Array.from({ length: this.total() }, (_, i) => {
      const from = -90 + step * i + GAP / 2;
      const to = Math.max(from + 1, from + step - GAP);
      return `M${point(from)}A${RADIUS} ${RADIUS} 0 ${to - from > 180 ? 1 : 0} 1 ${point(to)}`;
    });
  });
}
