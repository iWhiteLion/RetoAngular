import { Observable } from 'rxjs';
import { Product } from '../models/product.model';

/**
 * Puerto de salida: lo que el dominio necesita para persistir productos.
 * La infraestructura lo implementa; el resto de la app solo conoce esta abstracción.
 * Las fallas se emiten como errores del dominio (ver `product.errors.ts`).
 */
export abstract class ProductRepository {
  abstract getAll(): Observable<Product[]>;
  abstract existsById(id: string): Observable<boolean>;
  abstract create(product: Product): Observable<void>;
  abstract update(product: Product): Observable<void>;
  abstract delete(id: string): Observable<void>;
}
