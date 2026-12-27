import { Acta, MyChain, Obligation, ObligationStatus } from '../../core/models';

/** Lo que una empresa tiene pendiente con otra, sumando todas sus facturas abiertas. */
export interface Account {
  name: string;
  currency: string;
  balance: number;
  /** Cuánto bajaría si se aceptan las propuestas abiertas. */
  cancels: number;
  remains: number;
  /** Vencimiento más próximo. */
  due: string;
  overdue: boolean;
}

export interface Side {
  now: number;
  cancels: number;
  after: number;
}

/** Cómo queda la empresa antes y después de compensar, en una moneda. */
export interface Netting {
  currency: string;
  receivable: Side;
  payable: Side;
  net: Side;
}

export interface Accounts {
  receivable: Account[];
  payable: Account[];
  nettings: Netting[];
}

/** Una factura y cuánto baja. */
export interface InvoiceCut {
  reference: string | null;
  cut: number;
}

/** Una deuda anulada conserva su saldo en la API, así que se filtra por estado y no solo por monto. */
const LIVE: ObligationStatus[] = ['PENDING', 'PARTIAL', 'OVERDUE'];

/** Las propuestas ejecutadas ya están descontadas del saldo, y las rechazadas no descuentan nada. */
export const isOpen = (c: MyChain): boolean =>
  c.proposal_status === null || c.proposal_status === 'PENDING';

/** Los renglones de una propuesta donde la empresa es parte. Los demás no se muestran. */
export const ownEdges = (c: MyChain) => c.edges.filter((e) => e.debtor_is_me || e.creditor_is_me);

/** Qué facturas bajan y cuánto. Primero la que vence antes, el mismo orden que usa el servidor al ejecutar. */
export function cutInvoices(invoices: Obligation[], cancelled: number): InvoiceCut[] {
  const cuts: InvoiceCut[] = [];
  const open = invoices
    .filter((o) => LIVE.includes(o.status))
    .sort((a, b) => a.due_date.localeCompare(b.due_date) || a.id - b.id);
  for (const o of open) {
    const cut = Math.min(Number(o.balance), cancelled);
    if (cut <= 0) continue;
    cuts.push({ reference: o.reference, cut });
    cancelled -= cut;
  }
  return cuts;
}

/** Fecha local en formato ISO, comparable con los vencimientos de la API. */
const isoDay = (d: Date) =>
  new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);

/** Junta facturas y propuestas en una fila por empresa. Solo usa cuentas propias. */
export function buildAccounts(
  receivable: Obligation[],
  payable: Obligation[],
  chains: MyChain[],
  today = isoDay(new Date()),
): Accounts {
  const cancels = { owedToMe: new Map<string, number>(), owedByMe: new Map<string, number>() };
  for (const chain of chains.filter(isOpen)) {
    for (const e of ownEdges(chain)) {
      const side = e.creditor_is_me ? cancels.owedToMe : cancels.owedByMe;
      const key = `${e.creditor_is_me ? e.debtor_label : e.creditor_label}|${chain.currency}`;
      side.set(key, (side.get(key) ?? 0) + Number(e.cancelled));
    }
  }

  const group = (
    items: Obligation[],
    who: 'debtor' | 'creditor',
    planned: Map<string, number>,
  ): Account[] => {
    const byCompany = new Map<string, Account>();
    for (const o of items) {
      const balance = Number(o.balance);
      if (balance <= 0 || !LIVE.includes(o.status)) continue;
      const name = o[who].name;
      const key = `${name}|${o.currency}`;
      const a = byCompany.get(key);
      if (a) {
        a.balance += balance;
        if (o.due_date < a.due) a.due = o.due_date;
      } else {
        byCompany.set(key, {
          name,
          currency: o.currency,
          balance,
          cancels: 0,
          remains: 0,
          due: o.due_date,
          overdue: false,
        });
      }
    }
    for (const [key, a] of byCompany) {
      // Dos propuestas pueden tocar la misma cuenta: juntas nunca bajan más que el saldo.
      a.cancels = Math.min(a.balance, planned.get(key) ?? 0);
      a.remains = a.balance - a.cancels;
      a.overdue = a.due < today;
    }
    return [...byCompany.values()].sort((a, b) => b.cancels - a.cancels || b.balance - a.balance);
  };

  const mine = {
    receivable: group(receivable, 'debtor', cancels.owedToMe),
    payable: group(payable, 'creditor', cancels.owedByMe),
  };

  const total = (accounts: Account[], currency: string): Side => {
    const own = accounts.filter((a) => a.currency === currency);
    const now = own.reduce((t, a) => t + a.balance, 0);
    const down = own.reduce((t, a) => t + a.cancels, 0);
    return { now, cancels: down, after: now - down };
  };
  const currencies = [
    ...new Set(['BOB', ...[...mine.receivable, ...mine.payable].map((a) => a.currency)]),
  ];
  const nettings = currencies.map((currency) => {
    const r = total(mine.receivable, currency);
    const p = total(mine.payable, currency);
    return {
      currency,
      receivable: r,
      payable: p,
      net: { now: r.now - p.now, cancels: r.cancels - p.cancels, after: r.after - p.after },
    };
  });

  return { ...mine, nettings };
}

/** La copia del acta para una empresa: sus renglones y las partes que figuran en ellos. */
export function ownActa(acta: Acta, companyId: number): Acta {
  const tranches = acta.tranches.filter(
    (t) => t.debtor_id === companyId || t.creditor_id === companyId,
  );
  const parties = new Set(tranches.flatMap((t) => [t.debtor_id, t.creditor_id]));
  return { ...acta, tranches, companies: acta.companies.filter((c) => parties.has(c.id)) };
}
