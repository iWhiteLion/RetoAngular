import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of, Subject, throwError } from 'rxjs';
import { Product } from '../../../domain/models/product.model';
import { buildProduct } from '../../../../testing/product.fixtures';
import { CreateProductUseCase } from '../../../application/use-cases/create-product.use-case';
import { DeleteProductUseCase } from '../../../application/use-cases/delete-product.use-case';
import { GetProductsUseCase } from '../../../application/use-cases/get-products.use-case';
import { UpdateProductUseCase } from '../../../application/use-cases/update-product.use-case';
import { ConnectionError } from '../../../domain/errors/product.errors';
import { ProductStore } from './product.store';

describe('ProductStore', () => {
  let store: ProductStore;
  /** Un doble por caso de uso. */
  const operations = {
    getAll: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };
  const useCase = (fn: jest.Mock) => ({ execute: (...args: unknown[]) => fn(...args) });
  const first = buildProduct({ id: 'one', name: 'Producto uno' });
  const second = buildProduct({ id: 'two', name: 'Producto dos' });

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      providers: [
        { provide: GetProductsUseCase, useValue: useCase(operations.getAll) },
        { provide: CreateProductUseCase, useValue: useCase(operations.create) },
        { provide: UpdateProductUseCase, useValue: useCase(operations.update) },
        { provide: DeleteProductUseCase, useValue: useCase(operations.delete) },
      ],
    });
    store = TestBed.inject(ProductStore);
  });

  describe('load', () => {
    it('expone el estado de carga y los productos', () => {
      const response = new Subject<Product[]>();
      operations.getAll.mockReturnValue(response);

      store.load();
      expect(store.loading()).toBe(true);

      response.next([first, second]);
      response.complete();

      expect(store.loading()).toBe(false);
      expect(store.products()).toEqual([first, second]);
      expect(store.isEmpty()).toBe(false);
    });

    it('expone el error si la carga falla', () => {
      const error = new ConnectionError();
      operations.getAll.mockReturnValue(throwError(() => error));

      store.load();

      expect(store.hasError()).toBe(true);
      expect(store.error()).toBe(error);
      expect(store.loading()).toBe(false);
    });
  });

  describe('findById', () => {
    it('carga los productos si aún no están en memoria', async () => {
      operations.getAll.mockReturnValue(of([first, second]));

      await expect(firstValueFrom(store.findById('two'))).resolves.toEqual(second);
      expect(operations.getAll).toHaveBeenCalledTimes(1);
    });

    it('usa el estado en memoria si ya se cargó', async () => {
      operations.getAll.mockReturnValue(of([first]));
      store.load();

      await expect(firstValueFrom(store.findById('missing'))).resolves.toBeUndefined();
      expect(operations.getAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('escrituras', () => {
    beforeEach(() => {
      operations.getAll.mockReturnValue(of([first, second]));
      store.load();
    });

    it('create agrega el producto si el caso de uso termina bien', async () => {
      const created = buildProduct({ id: 'three' });
      operations.create.mockReturnValue(of(undefined));

      await firstValueFrom(store.create(created));

      expect(store.products()).toEqual([first, second, created]);
    });

    it('update reemplaza el producto', async () => {
      const updated = { ...second, name: 'Nombre nuevo' };
      operations.update.mockReturnValue(of(undefined));

      await firstValueFrom(store.update(updated));

      expect(store.products()).toEqual([first, updated]);
    });

    it('remove elimina el producto', async () => {
      operations.delete.mockReturnValue(of(undefined));

      await firstValueFrom(store.remove('one'));

      expect(operations.delete).toHaveBeenCalledWith('one');
      expect(store.products()).toEqual([second]);
    });

    it('no modifica el estado si el caso de uso falla', async () => {
      operations.delete.mockReturnValue(throwError(() => new Error('401')));

      await expect(firstValueFrom(store.remove('one'))).rejects.toThrow('401');
      expect(store.products()).toEqual([first, second]);
    });
  });
});
