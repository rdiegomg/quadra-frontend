import { CIRCLE, compensate } from './sample-circle';

describe('compensate', () => {
  it('descuenta el monto menor del círculo en cada deuda', () => {
    expect(compensate(CIRCLE)).toEqual({
      perDebt: 80_000,
      before: 405_000,
      cancelled: 320_000,
      after: 85_000,
    });
  });

  it('no cambia la posición neta de ninguna empresa', () => {
    const { perDebt } = compensate(CIRCLE);
    const net = (discount: number) =>
      CIRCLE.map(({ debtor }) => {
        const owed = CIRCLE.find((d) => d.creditor === debtor)!.amount - discount;
        const owes = CIRCLE.find((d) => d.debtor === debtor)!.amount - discount;
        return owed - owes;
      });
    expect(net(perDebt)).toEqual(net(0));
  });

  it('devuelve cero sin deudas', () => {
    expect(compensate([])).toEqual({ perDebt: 0, before: 0, cancelled: 0, after: 0 });
  });
});
