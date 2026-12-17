import { Observable, throwError } from 'rxjs';
import { InvalidProductError } from '../../domain/errors/product.errors';
import { Product } from '../../domain/models/product.model';
import { validateProduct } from '../../domain/rules/product.rules';

/**
 * Tipo de función que devuelve la fecha actual en formato ISO.
 */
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
