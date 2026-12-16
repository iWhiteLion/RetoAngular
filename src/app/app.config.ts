import { ApplicationConfig, Provider, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { CreateProductUseCase } from './application/use-cases/create-product.use-case';
import { DeleteProductUseCase } from './application/use-cases/delete-product.use-case';
import { GetProductsUseCase } from './application/use-cases/get-products.use-case';
import { UpdateProductUseCase } from './application/use-cases/update-product.use-case';
import { VerifyProductIdUseCase } from './application/use-cases/verify-product-id.use-case';
import { ProductRepository } from './domain/repositories/product.repository';
import { provideInfrastructure } from './infrastructure/infrastructure.providers';
import { routes } from './presentation/app.routes';

type UseCaseType = new (repository: ProductRepository) => unknown;

/** Los casos de uso no dependen de Angular: se registran aquí con su repositorio. */
function provideUseCases(...useCases: UseCaseType[]): Provider[] {
  return useCases.map((useCase) => ({
    provide: useCase,
    useFactory: (repository: ProductRepository) => new useCase(repository),
    deps: [ProductRepository],
  }));
}

/**
 * Raíz de composición: el único punto que conoce todas las capas y las conecta.
 * Presentación → Aplicación → Dominio ← Infraestructura.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withComponentInputBinding()),
    provideInfrastructure(),
    provideUseCases(
      GetProductsUseCase,
      VerifyProductIdUseCase,
      CreateProductUseCase,
      UpdateProductUseCase,
      DeleteProductUseCase,
    ),
  ],
};
