import { Observable } from 'rxjs';
import { Product } from '../../domain/models/product.model';
import { ProductRepository } from '../../domain/repositories/product.repository';

/** Obtiene el listado de productos financieros. */
export class GetProductsUseCase {
  constructor(private readonly repository: ProductRepository) {}

  execute(): Observable<Product[]> {
    return this.repository.getAll();
  }
}
