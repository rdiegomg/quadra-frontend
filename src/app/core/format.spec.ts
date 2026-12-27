import { money } from './format';

describe('money', () => {
  it('usa el separador de miles de cada idioma', () => {
    expect(money(1234567, 'es')).toBe('Bs\u00a01.234.567');
    expect(money(1234567, 'en')).toBe('Bs\u00a01,234,567');
  });

  it('respeta la moneda y los decimales', () => {
    expect(money(1500.5, 'es', 'USD', 2)).toBe('USD\u00a01.500,50');
  });

  it('pone el signo adelante y no muestra un cero negativo', () => {
    expect(money(-8900, 'es')).toBe('-Bs\u00a08.900');
    expect(money(-0.2, 'es')).toBe('Bs\u00a00');
  });
});
