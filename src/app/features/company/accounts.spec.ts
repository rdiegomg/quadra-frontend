import { Acta, MyChain, MyChainEdge, Obligation } from '../../core/models';
import { buildAccounts, cutInvoices, ownActa } from './accounts';

const company = (id: number, name: string) => ({ id, name, nit: String(id) });
const ME = company(1, 'Ferretería');

const debt = (
  debtor: typeof ME,
  creditor: typeof ME,
  balance: number,
  extra: Partial<Obligation> = {},
) =>
  ({
    debtor,
    creditor,
    balance: balance.toFixed(2),
    currency: 'BOB',
    due_date: '2026-12-10',
    status: 'PENDING',
    ...extra,
  }) as Obligation;

const edge = (
  debtor: string,
  creditor: string,
  balance: number | null,
  cancelled: number,
): MyChainEdge => ({
  debtor_label: debtor,
  creditor_label: creditor,
  debtor_is_me: debtor === ME.name,
  creditor_is_me: creditor === ME.name,
  balance: balance === null ? null : String(balance),
  cancelled: String(cancelled),
  remainder: balance === null ? null : String(balance - cancelled),
});

const chain = (cancelled: number, proposal_status: string | null = 'PENDING') =>
  ({
    currency: 'BOB',
    proposal_status,
    edges: [
      edge('Constructora', ME.name, 120_000, cancelled),
      edge(ME.name, 'Distribuidora', 95_000, cancelled),
      edge('Distribuidora', 'Empresa de Transporte', null, cancelled),
    ],
  }) as MyChain;

describe('cuentas de la empresa', () => {
  const receivable = [
    debt(company(2, 'Constructora'), ME, 100_000),
    debt(company(2, 'Constructora'), ME, 20_000, { due_date: '2026-11-18', status: 'PARTIAL' }),
    debt(company(6, 'Anulada SRL'), ME, 9_000, { status: 'CANCELLED' }),
    debt(company(5, 'Pagada SRL'), ME, 0, { status: 'PAID' }),
  ];
  const payable = [debt(ME, company(3, 'Distribuidora'), 95_000)];

  it('junta las facturas de cada empresa y descuenta lo que se cancela', () => {
    const acc = buildAccounts(receivable, payable, [chain(80_000)], '2026-12-01');
    expect(acc.receivable).toEqual([
      {
        name: 'Constructora',
        currency: 'BOB',
        balance: 120_000,
        cancels: 80_000,
        remains: 40_000,
        due: '2026-11-18',
        overdue: true,
      },
    ]);
    expect(acc.payable[0]).toMatchObject({
      name: 'Distribuidora',
      cancels: 80_000,
      remains: 15_000,
    });
    expect(acc.nettings).toEqual([
      {
        currency: 'BOB',
        receivable: { now: 120_000, cancels: 80_000, after: 40_000 },
        payable: { now: 95_000, cancels: 80_000, after: 15_000 },
        net: { now: 25_000, cancels: 0, after: 25_000 },
      },
    ]);
  });

  it('no muestra empresas ajenas a la cuenta', () => {
    const acc = buildAccounts(receivable, payable, [chain(80_000)]);
    expect(JSON.stringify(acc)).not.toContain('Transporte');
  });

  it('las propuestas ejecutadas o rechazadas no descuentan', () => {
    const acc = buildAccounts(receivable, payable, [
      chain(80_000, 'EXECUTED'),
      chain(80_000, 'REJECTED'),
    ]);
    expect(acc.nettings[0].payable).toEqual({ now: 95_000, cancels: 0, after: 95_000 });
  });

  it('dos propuestas sobre la misma cuenta nunca cancelan más que el saldo', () => {
    const acc = buildAccounts(receivable, payable, [chain(80_000), chain(60_000)]);
    expect(acc.payable[0]).toMatchObject({ cancels: 95_000, remains: 0 });
  });

  it('baja primero la factura que vence antes', () => {
    const late = debt(company(2, 'Constructora'), ME, 50_000, {
      id: 1,
      reference: 'B',
      due_date: '2026-12-20',
    });
    const soon = debt(company(2, 'Constructora'), ME, 20_000, {
      id: 2,
      reference: 'A',
      due_date: '2026-11-18',
    });
    const void_ = debt(company(2, 'Constructora'), ME, 9_000, {
      id: 3,
      reference: 'C',
      status: 'CANCELLED',
    });
    expect(cutInvoices([late, void_, soon], 30_000)).toEqual([
      { reference: 'A', cut: 20_000 },
      { reference: 'B', cut: 10_000 },
    ]);
  });

  it('separa los dólares de los bolivianos', () => {
    const usd = debt(ME, company(3, 'Distribuidora'), 1_000, { currency: 'USD' });
    const acc = buildAccounts(receivable, [...payable, usd], []);
    expect(acc.nettings.map((n) => [n.currency, n.payable.now])).toEqual([
      ['BOB', 95_000],
      ['USD', 1_000],
    ]);
  });

  it('la copia del acta solo trae los renglones propios', () => {
    const row = (debtor_id: number, creditor_id: number) => ({ debtor_id, creditor_id });
    const acta = {
      companies: [1, 2, 3, 4].map((id) => ({ id })),
      tranches: [row(2, 1), row(1, 3), row(3, 4), row(4, 2)],
    } as Acta;
    const own = ownActa(acta, 1);
    expect(own.tranches).toEqual([row(2, 1), row(1, 3)]);
    expect(own.companies.map((c) => c.id)).toEqual([1, 2, 3]);
  });
});
