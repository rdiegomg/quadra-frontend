import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** El anillo de Quadra, enorme y en tonos vecinos al fondo. Gira un cuarto cuando cambia lo que se muestra. */
@Component({
  selector: 'app-ring-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      viewBox="0 0 700 700"
      fill="none"
      stroke-width="66"
      stroke-linecap="round"
      aria-hidden="true"
      [style.transform]="'rotate(' + turn() + 'deg)'"
    >
      <path class="a" d="M47 278A300 300 0 0 1 278 47" />
      <path class="b" d="M402 47A300 300 0 0 1 633 278" />
      <path class="a" d="M278 633A300 300 0 0 1 47 402" />
      <path class="b" d="M633 402A300 300 0 0 1 402 633M550 550L656 656" />
    </svg>
  `,
  styles: `
    :host {
      position: absolute;
      inset: 0;
      overflow: hidden;
      border-radius: inherit;
      pointer-events: none;
    }
    svg {
      position: absolute;
      top: var(--ring-top, 50%);
      left: var(--ring-left, 50%);
      width: var(--ring-size, 90%);
      aspect-ratio: 1;
      translate: -50% -50%;
      transition: transform 1100ms var(--q-ease-in-out);
      animation: settle 1500ms var(--q-ease-out);
    }
    .a {
      stroke: var(--q-field-1);
    }
    .b {
      stroke: var(--q-field-2);
    }
    @keyframes settle {
      from {
        rotate: -80deg;
        opacity: 0;
      }
    }
  `,
})
export class RingFieldComponent {
  readonly turn = input(0);
}
