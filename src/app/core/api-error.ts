import { HttpErrorResponse } from '@angular/common/http';

/**
 * Mensaje para mostrar cuando falla un pedido. La API manda texto en los errores previstos y una
 * lista técnica cuando un campo no pasa la validación: en ese caso se usa `fallback`.
 */
export function apiError(err: HttpErrorResponse, fallback: string): string {
  const detail: unknown = err.error?.detail;
  return typeof detail === 'string' ? detail : fallback;
}
