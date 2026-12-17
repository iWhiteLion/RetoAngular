import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DuplicateProductIdError, InvalidProductError } from '../../domain/errors/product.errors';
import { Product } from '../../domain/models/product.model';
import { ProductRepository } from '../../domain/repositories/product.repository';
import { mapHttpErrors } from './http-error.mapper';
import { ProductListResponseDto, ValidationErrorResponseDto } from './product.dto';
import { toProduct, toProductDto } from './product.mapper';

const DUPLICATE_ID_MESSAGE = 'Duplicate identifier';

/** Adaptador HTTP del repositorio de productos para el backend `repo-interview`. */
@Injectable()
export class ProductHttpRepository extends ProductRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/products`;

  /**
   * Obtiene todos los productos desde el backend.
   */
  getAll(): Observable<Product[]> {
    return this.http.get<ProductListResponseDto>(this.url).pipe(
      map(({ data }) => data.map(toProduct)),
      mapHttpErrors(),
    );
  }

  /**
   * Verifica si un producto existe por su ID en el backend.
   */
  existsById(id: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.url}/verification/${encodeURIComponent(id)}`).pipe(mapHttpErrors());
  }

  /**
   * Crea un nuevo producto en el backend.
   */
  create(product: Product): Observable<void> {
    return this.http.post(this.url, toProductDto(product)).pipe(
      map(() => undefined),
      mapHttpErrors({ 400: (error) => this.badRequestOnCreate(error, product.id) }),
    );
  }

  /**
   * Actualiza un producto existente en el backend.
   */
  update(product: Product): Observable<void> {
    return this.http.put(this.byId(product.id), toProductDto(product)).pipe(
      map(() => undefined),
      mapHttpErrors({ 400: (error) => invalidProduct(error) }),
    );
  }

  /**
   * Elimina un producto por su ID en el backend.
   */
  delete(id: string): Observable<void> {
    return this.http.delete(this.byId(id)).pipe(
      map(() => undefined),
      mapHttpErrors(),
    );
  }

  /**
   * Construye la URL para un producto específico por su ID.
   */
  private byId(id: string): string {
    return `${this.url}/${encodeURIComponent(id)}`;
  }

  /**
   * Maneja errores de solicitud incorrecta (400) al crear un producto, diferenciando entre ID duplicado y otros errores de validación.
   * @param error - Error HTTP recibido del backend.
   * @param id - ID del producto que se intentó crear.
   * @returns Una instancia de `DuplicateProductIdError` si el ID ya existe, o `InvalidProductError` para otros errores de validación.
   */
  private badRequestOnCreate(error: HttpErrorResponse, id: string): Error {
    const body = error.error as ValidationErrorResponseDto | null;
    return body?.message?.includes(DUPLICATE_ID_MESSAGE)
      ? new DuplicateProductIdError(id)
      : invalidProduct(error);
  }
}

/**
 * Convierte un error HTTP de validación en una instancia de `InvalidProductError`, extrayendo los nombres de los campos que no pasaron la validación.
 * @param error - Error HTTP recibido del backend.
 * @returns Una instancia de `InvalidProductError` con los nombres de los campos inválidos.
 */
function invalidProduct(error: HttpErrorResponse): InvalidProductError {
  const body = error.error as ValidationErrorResponseDto | null;
  return new InvalidProductError(body?.errors?.map(({ property }) => property) ?? []);
}
