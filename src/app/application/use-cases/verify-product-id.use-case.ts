import { Observable } from 'rxjs';
import { ProductRepository } from '../../domain/repositories/product.repository';

/** Indica si ya existe un producto con el ID dado. */
export class VerifyProductIdUseCase {
  constructor(private readonly repository: ProductRepository) {}

  execute(id: string): Observable<boolean> {
    return this.repository.existsById(id);
  }
}
