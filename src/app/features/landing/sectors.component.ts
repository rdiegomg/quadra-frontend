import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../core/i18n';
import { LANDING } from './landing.content';

/** Elegí un rubro y mirá quién suele deberle y a quién le suele deber. */
@Component({
  selector: 'app-sectors',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="intro">
      <h2>{{ copy().title }}</h2>
      <p>{{ copy().text }}</p>
    </div>
    <div class="layout">
      <fieldset>
        <legend class="sr-only">{{ copy().choose }}</legend>
        @for (s of copy().rows; track $index) {
          <label>
            <input
              type="radio"
              name="sector"
              [checked]="picked() === $index"
              (change)="picked.set($index)"
            />
            <span>{{ s.name }}</span>
          </label>
        }
      </fieldset>
      <div class="chain" aria-live="polite">
        @for (s of [copy().rows[picked()]]; track s.name) {
          <p class="side in">
            <span>{{ copy().owedBy }}</span>
            <strong>{{ s.owedBy }}</strong>
          </p>
          <svg viewBox="0 0 24 48" aria-hidden="true">
            <path pathLength="1" d="M12 3V44" />
            <path pathLength="1" d="M4 36L12 44L20 36" />
          </svg>
          <p class="me">{{ s.name }}</p>
          <svg viewBox="0 0 24 48" aria-hidden="true">
            <path pathLength="1" d="M12 3V44" />
            <path pathLength="1" d="M4 36L12 44L20 36" />
          </svg>
          <p class="side out">
            <span>{{ copy().owesTo }}</span>
            <strong>{{ s.owesTo }}</strong>
          </p>
        }
      </div>
    </div>
    <p class="more">{{ copy().more }}</p>
  `,
  styles: `
    :host {
      display: block;
    }
    .intro {
      max-width: 780px;
    }
    .intro p,
    .more {
      margin: 20px 0 0;
      color: var(--q-muted);
      font-size: 1.125rem;
      line-height: 1.5;
    }
    .layout {
      display: grid;
      grid-template-columns: minmax(0, 6fr) minmax(0, 5fr);
      align-items: center;
      gap: clamp(28px, 6vw, 96px);
      margin-top: clamp(36px, 5vw, 72px);
    }
    fieldset {
      margin: 0;
      padding: 0;
      border: 0;
    }
    label {
      position: relative;
      display: block;
      cursor: pointer;
    }
    input {
      position: absolute;
      inset: 0;
      margin: 0;
      opacity: 0;
      cursor: pointer;
    }
    label span {
      display: block;
      padding: 0.16em 0;
      color: color-mix(in srgb, var(--q-text) 58%, var(--q-ground));
      font-size: clamp(1.5rem, 3.2vw, 2.75rem);
      font-weight: 520;
      letter-spacing: -0.042em;
      line-height: 1.12;
      transition: color 220ms ease;
    }
    input:checked + span {
      color: var(--q-text);
    }
    input:focus-visible + span {
      outline: 3px solid var(--q-focus, var(--q-accent-text));
      outline-offset: 3px;
      border-radius: 6px;
    }
    .chain {
      display: grid;
      justify-items: start;
      gap: 14px;
      min-height: 340px;
      align-content: center;
      padding: clamp(24px, 3vw, 44px);
      border: 1px solid var(--q-line);
      border-radius: 28px;
      background: var(--q-panel);
    }
    .chain p {
      margin: 0;
    }
    .side span {
      display: block;
      color: var(--q-muted);
    }
    .side strong {
      font-size: 1.375rem;
      font-weight: 560;
      letter-spacing: -0.025em;
    }
    .me {
      padding: 12px 20px;
      border-radius: 14px;
      background: var(--q-orange);
      color: var(--q-on-orange);
      font-size: 1.375rem;
      font-weight: 700;
      letter-spacing: -0.025em;
      line-height: 1.2;
    }
    svg {
      width: 24px;
      margin-left: 6px;
      fill: none;
      stroke: var(--q-line-strong);
      stroke-width: 2.5;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    /* La cadena se lee en orden: te deben, vos, debés */
    .in {
      animation: arrive 360ms var(--q-ease-out) both;
    }
    .me {
      animation: arrive 360ms var(--q-ease-out) 90ms both;
    }
    .out {
      animation: arrive 360ms var(--q-ease-out) 220ms both;
    }
    path {
      stroke-dasharray: 1;
      animation: draw 420ms var(--q-ease-out) 60ms both;
    }
    .me + svg path {
      animation-delay: 170ms;
    }
    @keyframes arrive {
      from {
        opacity: 0;
        transform: translateY(-10px);
      }
    }
    @keyframes draw {
      from {
        stroke-dashoffset: 1;
        opacity: 0;
      }
    }
    @media (hover: hover) {
      label:hover span {
        color: var(--q-text);
      }
    }
    @media (max-width: 860px) {
      .layout {
        grid-template-columns: minmax(0, 1fr);
      }
      .chain {
        border-radius: 22px;
      }
    }
  `,
})
export class SectorsComponent {
  private readonly i18n = inject(I18nService);
  protected readonly copy = computed(() => LANDING[this.i18n.lang()].sectors);
  protected readonly picked = signal(0);
}
