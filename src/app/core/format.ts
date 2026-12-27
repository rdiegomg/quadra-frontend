import { formatDate, formatNumber, formatPercent, registerLocaleData } from '@angular/common';
import localeEsBo from '@angular/common/locales/es-BO';
import { Pipe, PipeTransform, inject } from '@angular/core';
import { I18nService, Lang } from './i18n';

registerLocaleData(localeEsBo);

const LOCALE: Record<Lang, string> = { es: 'es-BO', en: 'en-US' };

/** Monto con la moneda adelante y el separador de miles del idioma: `Bs 120.000`. */
export function money(amount: number, lang: Lang, currency = 'BOB', decimals = 0): string {
  const symbol = currency === 'BOB' ? 'Bs' : currency;
  const digits = formatNumber(Math.abs(amount), LOCALE[lang], `1.${decimals}-${decimals}`);
  const sign = amount < 0 && Number(amount.toFixed(decimals)) !== 0 ? '-' : '';
  return `${sign}${symbol}\u00a0${digits}`;
}

export const percent = (ratio: number, lang: Lang): string =>
  formatPercent(ratio, LOCALE[lang], '1.0-1');

export const decimal = (value: number, lang: Lang): string =>
  formatNumber(value, LOCALE[lang], '1.1-1');

/** Los pipes son impuros porque el idioma se cambia sin recargar la página. */
@Pipe({ name: 'money', pure: false })
export class MoneyPipe implements PipeTransform {
  private readonly i18n = inject(I18nService);

  /** Acepta los montos como los manda la API: decimales en texto. */
  transform(value: number | string | null | undefined, currency = 'BOB', decimals = 0): string {
    return money(Number(value ?? 0), this.i18n.lang(), currency, decimals);
  }
}

/** Como el `date` de Angular, pero con los meses en el idioma elegido. */
@Pipe({ name: 'day', pure: false })
export class DayPipe implements PipeTransform {
  private readonly i18n = inject(I18nService);

  transform(value: string | null | undefined, format = 'd MMM y'): string {
    return value ? formatDate(value, format, LOCALE[this.i18n.lang()]) : '';
  }
}
