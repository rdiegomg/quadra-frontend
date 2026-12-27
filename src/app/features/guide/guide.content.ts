import { Lang } from '../../core/i18n';

export interface Item {
  title: string;
  text: string;
}

export interface GuideContent {
  title: string;
  intro: string;
  index: string;
  problem: { title: string; text: string; example: string; left: string };
  steps: { title: string; items: Item[] };
  concepts: { title: string; items: Item[] };
  tour: { title: string; items: Item[] };
  privacy: { title: string; items: string[] };
  faq: { title: string; items: Item[] };
}

/** Texto de la guía. Los montos del ejemplo son los mismos que usa la portada. */
export const GUIDE: Record<Lang, GuideContent> = {
  es: {
    title: 'Guía de Quadra',
    intro:
      'Quadra encuentra círculos y cadenas de deuda entre empresas y propone compensarlas. Cada empresa paga menos, cobra menos y nadie transfiere un boliviano.',
    index: 'En esta guía',
    problem: {
      title: 'El problema',
      text: 'Tu empresa le debe a un proveedor, ese proveedor le debe a otro y ese otro te debe a vos. Nadie tiene efectivo para pagar, pero buena parte de esas deudas se anula entre sí. No se nota porque cada empresa mira solo sus propias cuentas. Quadra mira la red completa.',
      example:
        'La constructora le debe Bs\u00a0120.000 a la ferretería. La ferretería le debe Bs\u00a095.000 a la distribuidora, la distribuidora Bs\u00a080.000 a la transportista y la transportista Bs\u00a0110.000 a la constructora. Quadra detecta el círculo y propone descontar Bs\u00a080.000 de cada deuda, que es el monto menor. Se cancelan Bs\u00a0320.000 sin que nadie transfiera dinero.',
      left: 'Quedan {amount}',
    },
    steps: {
      title: 'Cómo funciona',
      items: [
        {
          title: 'Cargás tus cuentas',
          text: 'Registrás lo que te deben y lo que debés, una por una o con una planilla CSV, con el NIT de cada contraparte y los documentos de respaldo.',
        },
        {
          title: 'El motor arma la red',
          text: 'Quadra construye el mapa de deudas entre todas las empresas registradas y detecta los círculos y las cadenas que se pueden compensar.',
        },
        {
          title: 'Recibís tu propuesta',
          text: 'Cada empresa ve solo lo suyo: cuánta deuda se le cancela y cuánto deja de cobrar.',
        },
        {
          title: 'Votan todas',
          text: 'Cada empresa acepta o rechaza desde su cuenta y el avance se ve en la propuesta. Se ejecuta solo si aceptan todas. Si una rechaza, la cadena queda fuera. Si los saldos cambian antes de cerrar, la propuesta caduca.',
        },
        {
          title: 'Se ejecuta y se emite el acta',
          text: 'Los saldos bajan en el momento: lo compensado se extingue y el resto sigue vigente. Quadra emite el acta y cada empresa recibe su copia con sus cuentas, lista para imprimir.',
        },
      ],
    },
    concepts: {
      title: 'Conceptos',
      items: [
        {
          title: 'Cadena cerrada',
          text: 'Un círculo de deudas: A le debe a B, B le debe a C y C le debe a A. Es el mejor caso, porque el monto menor se descuenta de todas las deudas a la vez.',
        },
        {
          title: 'Cadena abierta',
          text: 'Una fila de deudas que no cierra el círculo. También se compensa en parte: la primera empresa paga menos y la última cobra menos.',
        },
        {
          title: 'Eslabón',
          text: 'Cada deuda dentro de una cadena. Si falta un eslabón, la cadena no cierra. Por eso conviene que haya más empresas en la red.',
        },
        {
          title: 'Monto compensable',
          text: 'La menor de las deudas de la cadena. Es lo máximo que se puede cancelar sin cambiar la posición neta de las empresas intermedias.',
        },
        {
          title: 'Acta de compensación',
          text: 'El documento que formaliza el acuerdo cuando aceptaron todas: número, fecha, tus cuentas compensadas y los saldos que quedan.',
        },
      ],
    },
    tour: {
      title: 'Las pantallas',
      items: [
        {
          title: 'Mi empresa',
          text: 'Lo que te deben, lo que debés y tu saldo. Debajo, lo que podés cancelar hoy, para aceptar o rechazar, y tus cuentas empresa por empresa. Las propuestas anteriores quedan con su acta.',
        },
        {
          title: 'Cuentas',
          text: 'Tus cuentas por cobrar y por pagar, con número de factura, cuotas y vencimientos. Acá también las marcás como pagadas, las anulás o les adjuntás contratos y facturas.',
        },
        {
          title: 'Mapa',
          text: 'Tus cuentas dibujadas: a la izquierda quién te debe, en el centro tu empresa y a la derecha a quién le debés. Si hay una propuesta, cada cuenta dice cuánto se cancela.',
        },
      ],
    },
    privacy: {
      title: 'Privacidad',
      items: [
        'Ves solo tus propias cuentas: quién te debe, a quién le debés y cuánto se cancela.',
        'De las demás empresas de una propuesta solo ves cuántas son y cuántas aceptaron.',
        'Solo el equipo de Quadra ve la red completa, para poder encontrar los círculos.',
      ],
    },
    faq: {
      title: 'Preguntas frecuentes',
      items: [
        {
          title: '¿Cómo se paga Quadra?',
          text: 'Con una suscripción mensual fija, sin comisiones porcentuales ni intereses. Cargar tus cuentas, recibir propuestas y votar están incluidos.',
        },
        {
          title: '¿Qué pasa si una empresa de la cadena no acepta?',
          text: 'La propuesta queda rechazada y no se ejecuta. La compensación es voluntaria y necesita el acuerdo de todas.',
        },
        {
          title: '¿Y si alguien paga mientras se vota?',
          text: 'Los saldos del tramo cambian y la propuesta caduca. Así no se ejecuta sobre deudas que ya no existen.',
        },
        {
          title: '¿Qué pasa con la deuda que queda sin compensar?',
          text: 'Sigue vigente con sus condiciones originales. Solo se extingue la parte compensada.',
        },
        {
          title: '¿Las otras empresas pueden ver mis deudas?',
          text: 'No. Cada empresa ve solo lo que le deben y lo que debe.',
        },
      ],
    },
  },
  en: {
    title: 'Quadra guide',
    intro:
      'Quadra finds debt circles and chains between companies and proposes to compensate them. Every company pays less, collects less, and nobody transfers any money.',
    index: 'In this guide',
    problem: {
      title: 'The problem',
      text: 'Your company owes a supplier, that supplier owes another, and that one owes you. Nobody has cash to pay, yet a good part of those debts cancels out. It goes unnoticed because each company only looks at its own books. Quadra looks at the whole network.',
      example:
        'The builder owes the hardware store Bs\u00a0120,000. The hardware store owes the distributor Bs\u00a095,000, the distributor owes the carrier Bs\u00a080,000 and the carrier owes the builder Bs\u00a0110,000. Quadra detects the circle and proposes taking Bs\u00a080,000 off each debt, the smallest amount. Bs\u00a0320,000 is cancelled and nobody transfers money.',
      left: '{amount} left',
    },
    steps: {
      title: 'How it works',
      items: [
        {
          title: 'You upload your accounts',
          text: 'You register what you are owed and what you owe, one by one or with a CSV spreadsheet, with each counterparty tax ID and supporting documents.',
        },
        {
          title: 'The engine builds the network',
          text: 'Quadra builds the map of debts between all registered companies and detects the circles and chains that can be compensated.',
        },
        {
          title: 'You get your proposal',
          text: 'Each company only sees its own side: how much debt is cancelled and how much it stops collecting.',
        },
        {
          title: 'Everyone votes',
          text: 'Each company accepts or rejects from its own account, and progress shows on the proposal. It only runs if all of them accept. If one rejects, the chain is left out. If balances change before closing, the proposal expires.',
        },
        {
          title: 'It runs and the deed is issued',
          text: 'Balances go down right away: the compensated part is extinguished and the rest stays in force. Quadra issues the deed and each company gets its copy with its own accounts, ready to print.',
        },
      ],
    },
    concepts: {
      title: 'Concepts',
      items: [
        {
          title: 'Closed chain',
          text: 'A circle of debts: A owes B, B owes C and C owes A. This is the best case, because the smallest amount comes off every debt at once.',
        },
        {
          title: 'Open chain',
          text: 'A row of debts that does not close the circle. It can still be partly compensated: the first company pays less and the last one collects less.',
        },
        {
          title: 'Link',
          text: 'Each debt inside a chain. If a link is missing, the chain does not close. That is why more companies in the network helps.',
        },
        {
          title: 'Compensable amount',
          text: 'The smallest debt in the chain. It is the most that can be cancelled without changing the net position of the companies in between.',
        },
        {
          title: 'Compensation deed',
          text: 'The document that formalizes the agreement once everyone has accepted: number, date, your compensated accounts and the balances that remain.',
        },
      ],
    },
    tour: {
      title: 'The screens',
      items: [
        {
          title: 'My company',
          text: 'What you are owed, what you owe and your balance. Below, what you can cancel today, to accept or reject, and your accounts company by company. Past proposals stay there with their deed.',
        },
        {
          title: 'Accounts',
          text: 'Your receivables and payables, with invoice number, installments and due dates. This is also where you mark them as paid, void them, or attach contracts and invoices.',
        },
        {
          title: 'Map',
          text: 'Your accounts as a drawing: who owes you on the left, your company in the middle and who you owe on the right. If there is a proposal, each account says how much gets cancelled.',
        },
      ],
    },
    privacy: {
      title: 'Privacy',
      items: [
        'You only see your own accounts: who owes you, who you owe and how much is cancelled.',
        'About the other companies in a proposal you only see how many there are and how many accepted.',
        'Only the Quadra team sees the whole network, so it can find the circles.',
      ],
    },
    faq: {
      title: 'Frequently asked questions',
      items: [
        {
          title: 'How do I pay for Quadra?',
          text: 'With a fixed monthly subscription, no percentage fees and no interest. Adding your accounts, receiving proposals and voting are included.',
        },
        {
          title: 'What if a company in the chain does not accept?',
          text: 'The proposal is rejected and does not run. Compensation is voluntary and needs everyone to agree.',
        },
        {
          title: 'What if someone pays during the vote?',
          text: 'The balances on that link change and the proposal expires, so it never runs on debts that no longer exist.',
        },
        {
          title: 'What happens to the debt that is not compensated?',
          text: 'It stays in force under its original terms. Only the compensated part is extinguished.',
        },
        {
          title: 'Can other companies see my debts?',
          text: 'No. Each company only sees what it is owed and what it owes.',
        },
      ],
    },
  },
};
