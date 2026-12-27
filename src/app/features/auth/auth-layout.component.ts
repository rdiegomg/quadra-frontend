import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '../../core/i18n';
import { RingFieldComponent } from '../../shared/ring-field.component';

/** Marco de las pantallas de ingreso y registro: marca a la izquierda, formulario a la derecha. */
@Component({
  selector: 'app-auth-layout',
  imports: [RingFieldComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside class="lead-panel night">
      <app-ring-field />
      <p class="claim">{{ 'auth.claim' | t }} <em>{{ 'auth.claimAccent' | t }}</em></p>
      <ul>
        @for (key of points(); track key) {
          <li>{{ key | t }}</li>
        }
      </ul>
    </aside>
    <div class="content">
      <ng-content />
    </div>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(0, 6fr) minmax(0, 7fr);
      min-height: calc(100svh - var(--q-header));
      padding: 16px;
    }
    aside {
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      min-height: 620px;
      padding: clamp(32px, 3.6vw, 60px);
      border-radius: 28px;
      --ring-size: 118%;
      --ring-top: 14%;
      --ring-left: 64%;
    }
    .claim {
      position: relative;
      max-width: 10em;
      margin: 0;
      font-size: clamp(2rem, 3.4vw, 3.5rem);
      font-weight: 520;
      letter-spacing: -0.045em;
      line-height: 1.02;
      text-wrap: balance;
    }
    em {
      color: var(--q-accent-text);
      font-style: normal;
    }
    ul {
      position: relative;
      display: grid;
      gap: 8px;
      max-width: 44ch;
      margin: 24px 0 0;
      padding: 0;
      list-style: none;
      font-size: 1.0625rem;
      color: var(--q-muted);
      line-height: 1.45;
    }
    .content {
      display: grid;
      align-content: center;
      justify-items: center;
      padding: 48px var(--q-gutter);
    }
    @media (max-width: 900px) {
      :host {
        grid-template-columns: minmax(0, 1fr);
        padding: 0;
      }
      aside {
        display: none;
      }
      .content {
        align-content: start;
        padding-block: 32px 56px;
      }
    }
  `,
})
export class AuthLayoutComponent {
  /** Claves de traducción de los argumentos que acompañan a la marca. */
  readonly points = input.required<string[]>();
}
