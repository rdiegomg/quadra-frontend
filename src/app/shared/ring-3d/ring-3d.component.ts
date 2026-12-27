import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { prefersReducedMotion } from '../motion';
import { QuadraMarkComponent } from '../quadra-mark.component';
import type { RingScene } from './ring-scene';
import { RingState, easeOut, lerp, mix } from './ring-state';

const INTRO_MS = 1900;

/**
 * El logo de Quadra en volumen, con sus mismos colores. Se arma al aparecer y después acompaña al
 * mouse y al desplazamiento: solo se dibuja mientras algo cambia.
 */
@Component({
  selector: 'app-ring-3d',
  imports: [QuadraMarkComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <canvas #canvas aria-hidden="true"></canvas>
    @if (failed()) {
      <app-quadra-mark />
    }
  `,
  styles: `
    :host {
      position: relative;
      display: grid;
      place-items: center;
    }
    canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }
    app-quadra-mark {
      width: min(60%, 420px);
    }
  `,
})
export class Ring3dComponent {
  /** Radio del anillo respecto del lado más corto del lienzo. */
  readonly size = input(0.36);

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  /** Sin WebGL queda el logo de siempre. */
  protected readonly failed = signal(false);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      let stop: (() => void) | undefined;
      let gone = false;
      destroyRef.onDestroy(() => {
        gone = true;
        stop?.();
      });
      import('./ring-scene')
        .then(({ RingScene }) => {
          if (!gone) stop = this.play(new RingScene(this.canvas().nativeElement));
        })
        .catch(() => this.failed.set(true));
    });
  }

  private play(scene: RingScene): () => void {
    const reduced = prefersReducedMotion();
    const canvas = this.canvas().nativeElement;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let radius = 0;
    let raf = 0;
    let onScreen = false;
    let start = 0;
    let last = 0;

    const draw = (now: number) => {
      raf = 0;
      if (!onScreen) return;
      start ||= now;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      let state = logo(radius);
      const intro = reduced ? 1 : Math.min(1, (now - start) / INTRO_MS);
      if (intro < 1) state = mix(loose(radius), state, easeOut(intro));
      if (!reduced) {
        const follow = 1 - Math.exp(-dt * 5);
        pointer.x = lerp(pointer.x, pointer.tx, follow);
        pointer.y = lerp(pointer.y, pointer.ty, follow);
        const scrolled = Math.max(0, -canvas.getBoundingClientRect().top / innerHeight);
        state.rx += pointer.y * 0.16;
        state.ry += pointer.x * 0.26 + scrolled * 0.9;
        state.rz -= scrolled * 0.5;
      }
      scene.render(state);

      const drifting = Math.abs(pointer.x - pointer.tx) + Math.abs(pointer.y - pointer.ty) > 0.002;
      if (intro < 1 || drifting) wake();
    };
    const wake = () => {
      if (raf || !onScreen || document.hidden) return;
      raf = requestAnimationFrame(draw);
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointer.tx = (e.clientX / innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / innerHeight) * 2 - 1;
      wake();
    };
    const resize = new ResizeObserver(() => {
      const { clientWidth: w, clientHeight: h } = canvas;
      if (!w || !h) return;
      radius = Math.min(w, h) * this.size();
      scene.resize(w, h);
      wake();
    });
    const visible = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      wake();
    });

    resize.observe(canvas);
    visible.observe(canvas);
    addEventListener('pointermove', onPointer, { passive: true });
    addEventListener('scroll', wake, { passive: true });
    document.addEventListener('visibilitychange', wake);

    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      visible.disconnect();
      removeEventListener('pointermove', onPointer);
      removeEventListener('scroll', wake);
      document.removeEventListener('visibilitychange', wake);
      scene.dispose();
    };
  }
}

/** El logo quieto, apenas girado para que se note el volumen. */
const logo = (r: number): RingState => ({ r, rx: -0.26, ry: -0.38, rz: 0.02, explode: 0, tail: 1 });

/** De dónde salen los arcos cuando el logo se arma. */
const loose = (r: number): RingState => ({
  r: r * 0.92,
  rx: -1.25,
  ry: 1.1,
  rz: -1.5,
  explode: 1.5,
  tail: 0,
});
