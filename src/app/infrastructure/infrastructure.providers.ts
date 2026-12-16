import { provideHttpClient } from '@angular/common/http';
import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { ProductRepository } from '../domain/repositories/product.repository';
import { ProductHttpRepository } from './http/product-http.repository';

/** Conecta el puerto `ProductRepository` con su adaptador HTTP. */
export function provideInfrastructure(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideHttpClient(),
    { provide: ProductRepository, useClass: ProductHttpRepository },
  ]);
}
