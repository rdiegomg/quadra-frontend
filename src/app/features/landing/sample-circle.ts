import { money } from '../../core/format';
import { Lang } from '../../core/i18n';

/**
 * Círculo de ejemplo de la portada: lo usan el dibujo, su tabla y el acta.
 * Cambiar un monto aquí actualiza toda la página.
 *
 * El orden importa: cada empresa le debe a la siguiente y la última le debe a la primera.
 */
export type Company = 'builder' | 'hardware' | 'distributor' | 'carrier';

export interface Debt {
  debtor: Company;
  creditor: Company;
  amount: number;
}

export const CIRCLE: readonly Debt[] = [
  { debtor: 'builder', creditor: 'hardware', amount: 120_000 },
  { debtor: 'hardware', creditor: 'distributor', amount: 95_000 },
  { debtor: 'distributor', creditor: 'carrier', amount: 80_000 },
  { debtor: 'carrier', creditor: 'builder', amount: 110_000 },
];

export const COMPANIES: readonly Company[] = CIRCLE.map((d) => d.debtor);

export interface CircleResult {
  /** Lo que se descuenta de cada deuda: el monto menor del círculo. */
  perDebt: number;
  before: number;
  cancelled: number;
  after: number;
}

export function compensate(circle: readonly Debt[]): CircleResult {
  const before = circle.reduce((sum, d) => sum + d.amount, 0);
  const perDebt = circle.length ? Math.min(...circle.map((d) => d.amount)) : 0;
  const cancelled = perDebt * circle.length;
  return { perDebt, before, cancelled, after: before - cancelled };
}

export const RESULT = compensate(CIRCLE);

export const bs = (amount: number, lang: Lang): string => money(amount, lang);
