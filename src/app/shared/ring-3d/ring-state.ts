/** Todo lo que define un cuadro del anillo. */
export interface RingState {
  /** Radio, en píxeles de CSS. */
  r: number;
  rx: number;
  ry: number;
  rz: number;
  /** 0: anillo armado. 1: cuatro arcos sueltos. */
  explode: number;
  /** Cola de la Q: 0 todavía no salió, 1 es el logo. */
  tail: number;
}

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const easeOut = (t: number): number => 1 - (1 - t) ** 4;

export function mix(a: RingState, b: RingState, t: number): RingState {
  const n = (key: keyof RingState) => lerp(a[key], b[key], t);
  return {
    r: n('r'),
    rx: n('rx'),
    ry: n('ry'),
    rz: n('rz'),
    explode: n('explode'),
    tail: n('tail'),
  };
}
