import { Observable } from 'rxjs';
import { ProductRepository } from '../../domain/repositories/product.repository';

/** Elimina un producto por su ID. */
export class DeleteProductUseCase {
  constructor(private readonly repository: ProductRepository) {}

  execute(id: string): Observable<void> {
    return this.repository.delete(id);
  }
}
