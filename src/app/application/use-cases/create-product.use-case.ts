import { Observable } from 'rxjs';
import { Product } from '../../domain/models/product.model';
import { ProductRepository } from '../../domain/repositories/product.repository';
import { todayIsoDate } from '../../domain/utils/date.utils';
import { Clock, saveIfValid } from './save-product';

/** Registra un producto nuevo si cumple las reglas del dominio. */
export class CreateProductUseCase {
  constructor(
    private readonly repository: ProductRepository,
    private readonly today: Clock = todayIsoDate,
  ) {}

  execute(product: Product): Observable<void> {
    return saveIfValid(product, this.today(), (valid) => this.repository.create(valid));
  }
}
