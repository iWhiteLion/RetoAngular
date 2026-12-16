import { HttpClient, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DuplicateProductIdError, InvalidProductError } from '../../domain/errors/product.errors';
import { Product } from '../../domain/models/product.model';
import { ProductRepository } from '../../domain/repositories/product.repository';
import { mapHttpErrors } from './http-error.mapper';
import { FieldErrorsDto, ProductDto } from './product.dto';
import { toProduct, toProductDto } from './product.mapper';

const PARTIAL_CONTENT = 206;

/** Adaptador HTTP del repositorio de productos según el contrato de la API del enunciado. */
@Injectable()
export class ProductHttpRepository extends ProductRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/products`;

  getAll(): Observable<Product[]> {
    return this.http.get<ProductDto[]>(this.url).pipe(
      map((dtos) => dtos.map(toProduct)),
      mapHttpErrors(),
    );
  }

  existsById(id: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.url}/verification`, { params: { id } }).pipe(mapHttpErrors());
  }

  create(product: Product): Observable<void> {
    return this.http.post<unknown>(this.url, toProductDto(product), { observe: 'response' }).pipe(
      map((response) => ensureSaved(response)),
      mapHttpErrors({ 400: () => new DuplicateProductIdError(product.id) }),
    );
  }

  update(product: Product): Observable<void> {
    return this.http.put<unknown>(this.url, toProductDto(product), { observe: 'response' }).pipe(
      map((response) => ensureSaved(response)),
      mapHttpErrors(),
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete(this.url, { params: { id }, responseType: 'text' }).pipe(
      map(() => undefined),
      mapHttpErrors(),
    );
  }
}

/** HttpClient considera 206 como éxito; en este contrato significa datos inválidos. */
function ensureSaved(response: HttpResponse<unknown>): void {
  if (response.status === PARTIAL_CONTENT) {
    throw new InvalidProductError(Object.keys((response.body ?? {}) as FieldErrorsDto));
  }
}
