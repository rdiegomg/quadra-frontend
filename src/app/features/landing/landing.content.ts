import { Lang } from '../../core/i18n';
import { Company } from './sample-circle';

/**
 * Textos de la landing. Viven aquí y no en core/i18n.ts para que se descarguen
 * solo con esta página y para que TypeScript avise si falta una traducción.
 */
export interface LandingContent {
  companies: Record<Company, string>;
  /** `accent`: el final del título, que va en cobre. */
  hero: {
    title: string;
    accent: string;
    text: string;
    register: string;
    panel: string;
    demo: string;
  };
  /** El panel de una empresa, para probarlo sin entrar. */
  /** Cómo funciona, en el orden en que lo vive una empresa. */
  steps: {
    title: string;
    items: { title: string; text: string }[];
    guide: string;
  };
  /** El ejemplo: cuatro empresas en círculo, con la cuenta de cada deuda. */
  circle: {
    title: string;
    text: string;
    settle: string;
    choose: string;
    before: string;
    after: string;
    /** Lo que se lee sobre cada flecha antes y después, y cuando la deuda llega a cero. */
    owes: string;
    left: string;
    paid: string;
    /** Encabezados de la tabla. */
    who: string;
    was: string;
    cut: string;
    rest: string;
    total: string;
    owesTo: string;
  };
  ceiling: {
    title: string;
    text: string;
    owed: string;
    owe: string;
    atMost: string;
    stillOwed: string;
    stillOwe: string;
  };
  acta: {
    title: string;
    text: string;
    heading: string;
    copy: string;
    debtor: string;
    creditor: string;
    before: string;
    cancelled: string;
    residual: string;
    total: string;
    clause: string;
  };
  compare: {
    title: string;
    text: string;
    options: [string, string, string];
    rows: { label: string; values: [string, string, string] }[];
  };
  sectors: {
    title: string;
    text: string;
    owedBy: string;
    owesTo: string;
    choose: string;
    rows: { name: string; owedBy: string; owesTo: string }[];
    more: string;
  };
  faq: { title: string; items: { q: string; a: string }[] };
  why: { vision: string; mission: string };
  close: { title: string; text: string };
  footer: { place: string; guide: string; login: string; register: string };
}

const ES: LandingContent = {
  companies: {
    builder: 'Constructora',
    hardware: 'Ferretería',
    distributor: 'Distribuidora',
    carrier: 'Transportista',
  },
  hero: {
    title: 'Cancelá deudas de tu empresa sin mover dinero',
    accent: 'sin mover dinero',
    text: 'A vos te deben y vos también debés. Quadra cruza las cuentas de muchas empresas, encuentra las deudas que se anulan entre sí y las cancela con un acta.',
    register: 'Registrar mi empresa',
    panel: 'Ir a mi panel',
    demo: 'Ver la demo',
  },
  steps: {
    title: 'Cómo funciona para tu empresa',
    items: [
      {
        title: 'Cargás tus cuentas',
        text: 'Lo que te deben y lo que debés, con el NIT de cada empresa. Una por una o con una planilla.',
      },
      {
        title: 'Quadra busca deudas que se anulan',
        text: 'Te muestra qué deuda podés cancelar, con qué cuenta, y cuánto te queda en cada una.',
      },
      {
        title: 'Vos decidís',
        text: 'Si aceptan todas las empresas del círculo, los saldos bajan en el momento. Si una dice que no, no cambia nada.',
      },
    ],
    guide: 'Leer la guía',
  },
  circle: {
    title: 'Así bajan cuatro deudas sin que nadie pague',
    text: 'Cada empresa le debe a la siguiente y la última le debe a la primera: la deuda da toda la vuelta.',
    settle:
      'Quadra le descuenta a las cuatro el mismo monto, {perDebt}, que es la deuda más chica.',
    choose: 'Ver el círculo',
    before: 'Antes',
    after: 'Después',
    owes: 'debe',
    left: 'le queda deber',
    paid: 'ya no debe nada',
    who: 'Quién le debe a quién',
    was: 'Debía',
    cut: 'Se cancela',
    rest: 'Queda',
    total: 'Las cuatro juntas',
    owesTo: 'le debe a',
  },
  ceiling: {
    title: '¿Cuánto podrías cancelar?',
    text: 'Como máximo, el menor de estos dos montos. Cuánto se cancela de verdad depende de qué empresas estén en la red.',
    owed: 'Lo que te deben',
    owe: 'Lo que debés',
    atMost: 'Hasta',
    stillOwed: 'Te seguirían debiendo',
    stillOwe: 'Seguirías debiendo',
  },
  acta: {
    title: 'Queda escrito en un acta',
    text: 'Cada empresa recibe su acta con sus cuentas: lo que se canceló y el saldo que sigue vigente. Es el documento que necesita tu contador.',
    heading: 'Acta de compensación multilateral',
    copy: 'Copia de Ferretería',
    debtor: 'Deudor',
    creditor: 'Acreedor',
    before: 'Saldo previo',
    cancelled: 'Compensado',
    residual: 'Saldo residual',
    total: 'Compensado en cada cuenta',
    clause:
      'Las partes declaran aceptar la compensación de las obligaciones detalladas. El saldo residual, de existir, mantiene sus condiciones originales.',
  },
  compare: {
    title: 'Pedir prestado tapa el hueco. Compensar lo achica.',
    text: 'Tres salidas para la misma deuda vencida.',
    options: ['Préstamo bancario', 'Factoring', 'Quadra'],
    rows: [
      {
        label: 'Lo que debés',
        values: [
          'Lo pagás, y ahora le debés al banco',
          'Lo pagás con el adelanto',
          'Se cancela hasta el monto del círculo',
        ],
      },
      {
        label: 'Lo que te deben',
        values: [
          'Seguís esperando el cobro',
          'Lo cedés con descuento',
          'Baja en el mismo monto que tu deuda',
        ],
      },
      {
        label: 'Lo que te cuesta',
        values: ['Intereses', 'El descuento sobre cada factura', 'Una suscripción mensual fija'],
      },
      {
        label: 'Entra plata a tu cuenta',
        values: ['Sí', 'Sí', 'No. Dejás de necesitarla para esa deuda'],
      },
    ],
  },
  sectors: {
    title: 'Para empresas que venden y compran a crédito',
    text: 'Si te deben y debés, podés estar dentro de un círculo sin saberlo.',
    owedBy: 'Suelen deberle',
    owesTo: 'Suele deber a',
    choose: 'Elegí un rubro',
    rows: [
      { name: 'Ferreterías', owedBy: 'Constructoras', owesTo: 'Distribuidoras' },
      {
        name: 'Importadoras de filtros y llantas',
        owedBy: 'Transportistas y talleres',
        owesTo: 'Agencias de carga',
      },
      { name: 'Distribuidoras', owedBy: 'Ferreterías y comercios', owesTo: 'Transportistas' },
      { name: 'Constructoras', owedBy: 'Clientes de obra', owesTo: 'Ferreterías' },
      { name: 'Transportistas', owedBy: 'Distribuidoras', owesTo: 'Importadoras de llantas' },
    ],
    more: 'Y cualquier pyme con deudas cruzadas.',
  },
  faq: {
    title: 'Preguntas frecuentes',
    items: [
      {
        q: '¿Cuánto cuesta?',
        a: 'Se paga una suscripción mensual fija por empresa, sin comisiones porcentuales ni intereses. Cargar cuentas, recibir propuestas y votar están incluidos.',
      },
      {
        q: '¿Qué pasa si una empresa no acepta?',
        a: 'La propuesta no se ejecuta y todas las deudas siguen como estaban. Si algún saldo cambia durante la votación, la propuesta caduca.',
      },
      {
        q: '¿Y la parte de la deuda que no se compensa?',
        a: 'Sigue vigente con sus condiciones originales. Solo se extingue el monto que figura en el acta.',
      },
      {
        q: '¿Sirve si el círculo no se cierra?',
        a: 'Sí, en parte. En una cadena abierta el primero paga menos y el último cobra menos.',
      },
      {
        q: '¿Las otras empresas pueden ver mis cuentas?',
        a: 'No. Cada empresa ve solo lo que le deben y lo que debe. De las demás no aparecen ni el nombre ni los montos.',
      },
    ],
  },
  why: {
    vision: 'Que las empresas del mundo crezcan juntas, convirtiendo sus deudas en impulso.',
    mission:
      'Para eso conectamos las cuentas por cobrar y por pagar de toda una red, encontramos las deudas que se anulan entre sí y las cancelamos con respaldo legal, sin mover dinero.',
  },
  close: {
    title: 'Ya se deben. Solo falta que lo sepan.',
    text: 'Registrá tu empresa y cargá tus cuentas. La red empieza a trabajar desde el primer vínculo.',
  },
  footer: {
    place: 'Santa Cruz de la Sierra, Bolivia',
    guide: 'Guía',
    login: 'Ingresar',
    register: 'Registrar empresa',
  },
};

const EN: LandingContent = {
  companies: {
    builder: 'Builder',
    hardware: 'Hardware store',
    distributor: 'Distributor',
    carrier: 'Carrier',
  },
  hero: {
    title: 'Cancel your company’s debts without moving money',
    accent: 'without moving money',
    text: 'Others owe you, and you owe others. Quadra crosses the accounts of many companies, finds the debts that cancel each other out and settles them with a formal deed.',
    register: 'Register my company',
    panel: 'Go to my dashboard',
    demo: 'See the demo',
  },
  steps: {
    title: 'How it works for your company',
    items: [
      {
        title: 'You add your accounts',
        text: 'What you are owed and what you owe, with each company’s tax ID. One by one or from a spreadsheet.',
      },
      {
        title: 'Quadra finds debts that cancel out',
        text: 'It shows which debt you can cancel, with which account, and how much is left on each one.',
      },
      {
        title: 'You decide',
        text: 'If every company in the circle accepts, balances drop right away. If one says no, nothing changes.',
      },
    ],
    guide: 'Read the guide',
  },
  circle: {
    title: 'How four debts go down without anyone paying',
    text: 'Each company owes the next one and the last owes the first: the debt goes all the way around.',
    settle: 'Quadra takes the same amount off all four, {perDebt}, which is the smallest debt.',
    choose: 'See the circle',
    before: 'Before',
    after: 'After',
    owes: 'owes',
    left: 'still owes',
    paid: 'owes nothing now',
    who: 'Who owes whom',
    was: 'Owed',
    cut: 'Cancelled',
    rest: 'Left',
    total: 'All four together',
    owesTo: 'owes',
  },
  ceiling: {
    title: 'How much could you cancel?',
    text: 'At most, the smaller of these two amounts. How much is really cancelled depends on which companies are in the network.',
    owed: 'What you are owed',
    owe: 'What you owe',
    atMost: 'Up to',
    stillOwed: 'You would still be owed',
    stillOwe: 'You would still owe',
  },
  acta: {
    title: 'It ends in a formal deed',
    text: 'Each company gets a deed with its own accounts: what was cancelled and the balance that remains. It is the document your accountant needs.',
    heading: 'Multilateral compensation deed',
    copy: 'Hardware store’s copy',
    debtor: 'Debtor',
    creditor: 'Creditor',
    before: 'Previous balance',
    cancelled: 'Compensated',
    residual: 'Remaining',
    total: 'Compensated on each account',
    clause:
      'The parties accept the compensation of the obligations listed. Any remaining balance keeps its original terms.',
  },
  compare: {
    title: 'Borrowing fills the gap. Compensating shrinks it.',
    text: 'Three ways out of the same overdue debt.',
    options: ['Bank loan', 'Factoring', 'Quadra'],
    rows: [
      {
        label: 'What you owe',
        values: [
          'You pay it, and now you owe the bank',
          'You pay it with the advance',
          'It is cancelled up to the circle’s amount',
        ],
      },
      {
        label: 'What you are owed',
        values: [
          'You are still waiting to collect',
          'You hand it over at a discount',
          'It drops by the same amount as your debt',
        ],
      },
      {
        label: 'What it costs',
        values: ['Interest', 'The discount on each invoice', 'A fixed monthly subscription'],
      },
      {
        label: 'Cash comes in',
        values: ['Yes', 'Yes', 'No. You stop needing it for that debt'],
      },
    ],
  },
  sectors: {
    title: 'For companies that sell and buy on credit',
    text: 'If you are owed and you owe, you may be inside a circle without knowing it.',
    owedBy: 'Often owed by',
    owesTo: 'Often owes',
    choose: 'Pick a sector',
    rows: [
      { name: 'Hardware stores', owedBy: 'Builders', owesTo: 'Distributors' },
      {
        name: 'Filter and tyre importers',
        owedBy: 'Carriers and workshops',
        owesTo: 'Freight agencies',
      },
      { name: 'Distributors', owedBy: 'Hardware stores and shops', owesTo: 'Carriers' },
      { name: 'Builders', owedBy: 'Construction clients', owesTo: 'Hardware stores' },
      { name: 'Carriers', owedBy: 'Distributors', owesTo: 'Tyre importers' },
    ],
    more: 'And any small business with crossed debts.',
  },
  faq: {
    title: 'Common questions',
    items: [
      {
        q: 'How much does it cost?',
        a: 'Each company pays a fixed monthly subscription, with no percentage fees and no interest. Adding accounts, receiving proposals and voting are included.',
      },
      {
        q: 'What if one company does not accept?',
        a: 'The proposal does not run and every debt stays as it was. If a balance changes during the vote, the proposal expires.',
      },
      {
        q: 'What about the part that is not compensated?',
        a: 'It stays in force under its original terms. Only the amount on the deed is extinguished.',
      },
      {
        q: 'Does it help if the circle does not close?',
        a: 'Yes, in part. In an open chain the first company pays less and the last one collects less.',
      },
      {
        q: 'Can other companies see my accounts?',
        a: 'No. Each company only sees what it is owed and what it owes. Neither the names nor the amounts of the others appear.',
      },
    ],
  },
  why: {
    vision: 'A world where companies grow together, turning their debts into momentum.',
    mission:
      'To get there we connect the receivables and payables of a whole network, find the debts that cancel each other out and close them with legal backing, without moving money.',
  },
  close: {
    title: 'They already owe each other. They just don’t know it yet.',
    text: 'Register your company and add your accounts. The network starts working from the first link.',
  },
  footer: {
    place: 'Santa Cruz de la Sierra, Bolivia',
    guide: 'Guide',
    login: 'Sign in',
    register: 'Register company',
  },
};

export const LANDING: Record<Lang, LandingContent> = { es: ES, en: EN };

/** Reemplaza {clave} por su valor. */
export function fill(text: string, values: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}
