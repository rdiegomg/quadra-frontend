import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router } from '@angular/router';
import { DemoService } from '../../core/demo.service';
import { TranslatePipe } from '../../core/i18n';
import { RingFieldComponent } from '../../shared/ring-field.component';

/** El servidor de la demo se apaga cuando nadie lo usa: si tarda, se avisa por qué. */
const SLOW_MS = 3500;

/** Entra sola a la demo, como la empresa de muestra. */
@Component({
  selector: 'app-demo',
  imports: [MatProgressSpinnerModule, RingFieldComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="night">
      <app-ring-field />
      <div role="status">
        @if (failed()) {
          <h1>{{ 'demo.failed' | t }}</h1>
          <button type="button" class="q-btn" (click)="enter()">{{ 'demo.retry' | t }}</button>
        } @else {
          <mat-spinner diameter="36" />
          <h1>{{ 'demo.opening' | t }}</h1>
          @if (slow()) {
            <p>{{ 'demo.slow' | t }}</p>
          }
        }
      </div>
    </section>
  `,
  styles: `
    section {
      --ring-size: max(70%, 620px);
      position: relative;
      display: grid;
      align-content: center;
      min-height: calc(100svh - var(--q-header));
      padding: clamp(24px, 8vw, 120px);
    }
    div {
      position: relative;
    }
    h1 {
      max-width: 14em;
      margin: 24px 0 0;
      font-size: clamp(1.875rem, 4vw, 3.25rem);
      font-weight: 520;
      letter-spacing: -0.045em;
      line-height: 1.05;
    }
    p {
      max-width: 46ch;
      margin: 16px 0 0;
      color: var(--q-muted);
      font-size: 1.125rem;
      line-height: 1.5;
    }
    .q-btn {
      margin-top: 28px;
    }
  `,
})
export class DemoComponent {
  private readonly demo = inject(DemoService);
  private readonly router = inject(Router);

  protected readonly slow = signal(false);
  protected readonly failed = signal(false);
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    this.enter();
  }

  protected enter(): void {
    this.failed.set(false);
    this.slow.set(false);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.slow.set(true), SLOW_MS);
    this.demo.start().subscribe({
      next: () => this.router.navigateByUrl('/dashboard', { replaceUrl: true }),
      error: () => {
        clearTimeout(this.timer);
        this.failed.set(true);
      },
    });
  }
}
