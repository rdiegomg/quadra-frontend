import { RingState, mix } from './ring-state';

describe('mix', () => {
  const loose: RingState = { r: 90, rx: -1, ry: 1, rz: -1.5, explode: 1.5, tail: 0 };
  const logo: RingState = { r: 100, rx: -0.3, ry: -0.5, rz: 0, explode: 0, tail: 1 };

  it('arranca suelto y termina siendo el logo', () => {
    expect(mix(loose, logo, 0)).toEqual(loose);
    const end = mix(loose, logo, 1);
    for (const key of Object.keys(logo) as (keyof RingState)[])
      expect(end[key]).toBeCloseTo(logo[key]);
  });

  it('a mitad de camino queda entre los dos', () => {
    const half = mix(loose, logo, 0.5);
    expect(half.explode).toBeCloseTo(0.75);
    expect(half.tail).toBeCloseTo(0.5);
  });
});
