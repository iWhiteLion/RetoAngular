import { HttpErrorResponse } from '@angular/common/http';
import { catchError, MonoTypeOperatorFunction, throwError } from 'rxjs';
import {
  ConnectionError,
  ProductModificationForbiddenError,
  ProductNotFoundError,
  ServiceUnavailableError,
} from '../../domain/errors/product.errors';

/** Traducciones propias de una operación, por código HTTP. */
export type StatusOverrides = Partial<Record<number, (error: HttpErrorResponse) => Error>>;

const NO_CONNECTION = 0;
const SERVER_ERROR = 500;

/** Traduce un error HTTP a un error del dominio. Otros errores se devuelven sin cambios. */
export function toDomainError(error: unknown, overrides: StatusOverrides = {}): unknown {
  if (!(error instanceof HttpErrorResponse)) {
    return error;
  }
  const override = overrides[error.status];
  if (override) {
    return override(error);
  }
  if (error.status === NO_CONNECTION) {
    return new ConnectionError();
  }
  if (error.status === 401 || error.status === 403) {
    return new ProductModificationForbiddenError();
  }
  if (error.status === 404) {
    return new ProductNotFoundError();
  }
  if (error.status >= SERVER_ERROR) {
    return new ServiceUnavailableError();
  }
  return error;
}

/** Operador RxJS: ningún `HttpErrorResponse` sale de la infraestructura. */
export function mapHttpErrors<T>(overrides: StatusOverrides = {}): MonoTypeOperatorFunction<T> {
  return catchError((error: unknown) => throwError(() => toDomainError(error, overrides)));
}
