import { Observable } from 'rxjs';
import { ProductRepository } from '../../domain/repositories/product.repository';

/**
 * Caso de uso para verificar si un producto existe por su ID.
 */
export class VerifyProductIdUseCase {
  constructor(private readonly repository: ProductRepository) {}

  /**
   * Ejecuta el caso de uso para verificar si un producto existe por su ID.
   */
  execute(id: string): Observable<boolean> {
    return this.repository.existsById(id);
  }
}
