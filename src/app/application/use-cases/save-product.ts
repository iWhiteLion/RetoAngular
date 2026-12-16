import { Observable, throwError } from 'rxjs';
import { InvalidProductError } from '../../domain/errors/product.errors';
import { Product } from '../../domain/models/product.model';
import { validateProduct } from '../../domain/rules/product.rules';

/** Fuente de la fecha actual (`YYYY-MM-DD`); se inyecta para poder fijarla en pruebas. */
export type Clock = () => string;

/**
 * Valida el producto con las reglas del dominio antes de persistirlo.
 * Si alguna regla falla, no llega al repositorio y se emite `InvalidProductError`.
 */
export function saveIfValid(
  product: Product,
  today: string,
  persist: (product: Product) => Observable<void>,
): Observable<void> {
  const fields = Object.keys(validateProduct(product, today));
  return fields.length ? throwError(() => new InvalidProductError(fields)) : persist(product);
}
