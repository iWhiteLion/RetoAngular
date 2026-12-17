import { Observable } from 'rxjs';
import { Product } from '../../domain/models/product.model';
import { ProductRepository } from '../../domain/repositories/product.repository';

/**
 * Caso de uso para obtener todos los productos.
 */
export class GetProductsUseCase {
  constructor(private readonly repository: ProductRepository) {}

  /**
   * Ejecuta el caso de uso para obtener todos los productos.
   */
  execute(): Observable<Product[]> {
    return this.repository.getAll();
  }
}
