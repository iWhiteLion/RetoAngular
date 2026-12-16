import { firstValueFrom, of } from 'rxjs';
import { buildProduct } from '../../../testing/product.fixtures';
import { Product } from '../../domain/models/product.model';
import { InvalidProductError } from '../../domain/errors/product.errors';
import { ProductRepository } from '../../domain/repositories/product.repository';
import { CreateProductUseCase } from './create-product.use-case';
import { DeleteProductUseCase } from './delete-product.use-case';
import { GetProductsUseCase } from './get-products.use-case';
import { UpdateProductUseCase } from './update-product.use-case';
import { VerifyProductIdUseCase } from './verify-product-id.use-case';

/** Repositorio en memoria: los casos de uso no necesitan Angular ni HTTP para probarse. */
function createRepository(): jest.Mocked<ProductRepository> {
  return {
    getAll: jest.fn(() => of([buildProduct()])),
    existsById: jest.fn((_id: string) => of(true)),
    create: jest.fn((_product: Product) => of(undefined)),
    update: jest.fn((_product: Product) => of(undefined)),
    delete: jest.fn((_id: string) => of(undefined)),
  };
}

const today = () => '2027-01-15';

describe('casos de uso de productos', () => {
  let repository: jest.Mocked<ProductRepository>;

  beforeEach(() => (repository = createRepository()));

  it('GetProductsUseCase devuelve el listado del repositorio', async () => {
    await expect(firstValueFrom(new GetProductsUseCase(repository).execute())).resolves.toEqual([
      buildProduct(),
    ]);
  });

  it('VerifyProductIdUseCase consulta si el ID existe', async () => {
    await expect(firstValueFrom(new VerifyProductIdUseCase(repository).execute('trj-crd'))).resolves.toBe(
      true,
    );
    expect(repository.existsById).toHaveBeenCalledWith('trj-crd');
  });

  it('DeleteProductUseCase elimina por ID', async () => {
    await firstValueFrom(new DeleteProductUseCase(repository).execute('trj-crd'));
    expect(repository.delete).toHaveBeenCalledWith('trj-crd');
  });

  describe.each([
    ['CreateProductUseCase', CreateProductUseCase, 'create'],
    ['UpdateProductUseCase', UpdateProductUseCase, 'update'],
  ] as const)('%s', (_, UseCase, method) => {
    it('persiste un producto válido', async () => {
      const product = buildProduct();

      await firstValueFrom(new UseCase(repository, today).execute(product));

      expect(repository[method]).toHaveBeenCalledWith(product);
    });

    it('rechaza un producto que no cumple las reglas sin llamar al repositorio', async () => {
      const product = buildProduct({ name: 'abc', date_release: '2027-01-01' });

      const result = firstValueFrom(new UseCase(repository, today).execute(product));

      await expect(result).rejects.toBeInstanceOf(InvalidProductError);
      await expect(result).rejects.toMatchObject({ fields: ['name', 'date_release', 'date_revision'] });
      expect(repository[method]).not.toHaveBeenCalled();
    });

    it('usa la fecha actual por defecto', async () => {
      const product = buildProduct({ date_release: '2000-01-01', date_revision: '2001-01-01' });

      await expect(firstValueFrom(new UseCase(repository).execute(product))).rejects.toBeInstanceOf(
        InvalidProductError,
      );
    });
  });
});
