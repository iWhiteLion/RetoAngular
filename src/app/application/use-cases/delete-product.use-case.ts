import { Observable } from 'rxjs';
import { ProductRepository } from '../../domain/repositories/product.repository';

/**
 * Caso de uso para eliminar un producto.
 */
export class DeleteProductUseCase {
  constructor(private readonly repository: ProductRepository) {}

  /**
   * Ejecuta el caso de uso para eliminar un producto.
   */
  execute(id: string): Observable<void> {
    return this.repository.delete(id);
  }
}
