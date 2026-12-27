import { DestroyRef, Directive, ElementRef, afterNextRender, inject, output, signal } from '@angular/core';

/** Sin matchMedia (pruebas en jsdom) se asume movimiento normal. */
export const prefersReducedMotion = (): boolean =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const easeOut = (t: number): number => 1 - (1 - t) ** 4;

/** Lleva un número de un valor a otro. Devuelve cómo cortarlo a mitad de camino. */
export function tween(from: number, to: number, ms: number, step: (value: number) => void): () => void {
  if (from === to || ms <= 0 || prefersReducedMotion() || typeof requestAnimationFrame !== 'function') {
    step(to);
    return () => {};
  }
  const start = performance.now();
  let raf = requestAnimationFrame(function frame(now) {
    const t = Math.min(1, Math.max(0, (now - start) / ms));
    step(from + (to - from) * easeOut(t));
    if (t < 1) raf = requestAnimationFrame(frame);
  });
  return () => cancelAnimationFrame(raf);
}

/**
 * Agrega la clase `seen` la primera vez que el elemento entra en pantalla. Qué se mueve lo decide el
 * CSS de cada sección. Si el navegador no puede observarlo, el contenido se muestra directamente.
 */
@Directive({ selector: '[appSeen]', host: { '[class.seen]': 'seen()', class: 'waits' } })
export class SeenDirective {
  readonly appSeen = output<void>();
  protected readonly seen = signal(false);

  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const show = () => {
        this.seen.set(true);
        this.appSeen.emit();
      };
      if (typeof IntersectionObserver !== 'function') return show();
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          observer.disconnect();
          show();
        },
        { rootMargin: '0px 0px -18% 0px' },
      );
      observer.observe(el);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
