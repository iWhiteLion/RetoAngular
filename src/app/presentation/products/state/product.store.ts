import { computed, inject, Injectable, signal } from '@angular/core';
import { finalize, map, Observable, of, tap } from 'rxjs';
import { CreateProductUseCase } from '../../../application/use-cases/create-product.use-case';
import { DeleteProductUseCase } from '../../../application/use-cases/delete-product.use-case';
import { GetProductsUseCase } from '../../../application/use-cases/get-products.use-case';
import { UpdateProductUseCase } from '../../../application/use-cases/update-product.use-case';
import { Product } from '../../../domain/models/product.model';

/**
 * Estado de la vista de productos basado en signals.
 * Las pantallas leen de aquí; las escrituras pasan por los casos de uso y,
 * solo si terminan bien, se reflejan en el estado.
 */
@Injectable({ providedIn: 'root' })
export class ProductStore {
  private readonly getProducts = inject(GetProductsUseCase);
  private readonly createProduct = inject(CreateProductUseCase);
  private readonly updateProduct = inject(UpdateProductUseCase);
  private readonly deleteProduct = inject(DeleteProductUseCase);

  private readonly state = signal<Product[]>([]);
  private readonly loadingState = signal(false);
  private readonly loadError = signal<unknown>(null);
  private loaded = false;

  readonly products = this.state.asReadonly();
  readonly loading = this.loadingState.asReadonly();
  /** Error de la última carga (un error del dominio) o `null`. */
  readonly error = this.loadError.asReadonly();
  readonly hasError = computed(() => this.loadError() !== null);
  readonly isEmpty = computed(() => this.state().length === 0);

  load(): void {
    this.loadingState.set(true);
    this.loadError.set(null);
    this.getProducts
      .execute()
      .pipe(finalize(() => this.loadingState.set(false)))
      .subscribe({
        next: (products) => this.setProducts(products),
        error: (error: unknown) => this.loadError.set(error),
      });
  }

  /** Busca un producto; si aún no se cargó el listado (p. ej. acceso directo por URL), lo carga. */
  findById(id: string): Observable<Product | undefined> {
    if (this.loaded) {
      return of(this.find(id));
    }
    return this.getProducts.execute().pipe(
      tap((products) => this.setProducts(products)),
      map(() => this.find(id)),
    );
  }

  create(product: Product): Observable<void> {
    return this.createProduct
      .execute(product)
      .pipe(tap(() => this.state.update((products) => [...products, product])));
  }

  update(product: Product): Observable<void> {
    return this.updateProduct.execute(product).pipe(
      tap(() =>
        this.state.update((products) =>
          products.map((item) => (item.id === product.id ? product : item)),
        ),
      ),
    );
  }

  remove(id: string): Observable<void> {
    return this.deleteProduct
      .execute(id)
      .pipe(tap(() => this.state.update((products) => products.filter((item) => item.id !== id))));
  }

  private setProducts(products: Product[]): void {
    this.state.set(products);
    this.loaded = true;
  }

  private find(id: string): Product | undefined {
    return this.state().find((product) => product.id === id);
  }
}
