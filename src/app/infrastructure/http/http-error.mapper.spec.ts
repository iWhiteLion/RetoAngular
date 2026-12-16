import { HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom, throwError } from 'rxjs';
import {
  ConnectionError,
  ProductModificationForbiddenError,
  ProductNotFoundError,
  ServiceUnavailableError,
} from '../../domain/errors/product.errors';
import { mapHttpErrors, toDomainError } from './http-error.mapper';

const httpError = (status: number) => new HttpErrorResponse({ status });

describe('http-error.mapper', () => {
  it.each([
    [0, ConnectionError],
    [401, ProductModificationForbiddenError],
    [403, ProductModificationForbiddenError],
    [404, ProductNotFoundError],
    [500, ServiceUnavailableError],
    [503, ServiceUnavailableError],
  ])('status %i → %p', (status, type) => {
    expect(toDomainError(httpError(status))).toBeInstanceOf(type);
  });

  it('deja sin cambios los códigos sin traducción y los errores que no son HTTP', () => {
    const teapot = httpError(418);
    const other = new Error('otro');

    expect(toDomainError(teapot)).toBe(teapot);
    expect(toDomainError(other)).toBe(other);
  });

  it('prioriza la traducción propia de la operación', () => {
    const custom = new Error('propio');

    expect(toDomainError(httpError(404), { 404: () => custom })).toBe(custom);
  });

  it('mapHttpErrors traduce el error dentro del flujo', async () => {
    const result = firstValueFrom(throwError(() => httpError(0)).pipe(mapHttpErrors()));

    await expect(result).rejects.toBeInstanceOf(ConnectionError);
  });
});
