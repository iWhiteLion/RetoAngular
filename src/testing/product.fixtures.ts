import { Product } from '../app/domain/models/product.model';

export function buildProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 'trj-crd',
    name: 'Tarjetas de Credito',
    description: 'Tarjeta de consumo bajo la modalidad de credito',
    logo: 'https://example.com/logo.png',
    date_release: '2027-02-01',
    date_revision: '2028-02-01',
    ...overrides,
  };
}
