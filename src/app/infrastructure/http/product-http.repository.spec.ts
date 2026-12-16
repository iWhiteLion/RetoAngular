import { HttpTestingController } from '@angular/common/http/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { buildProduct } from '../../../testing/product.fixtures';
import {
  DuplicateProductIdError,
  InvalidProductError,
  ProductNotFoundError,
} from '../../domain/errors/product.errors';
import { ProductRepository } from '../../domain/repositories/product.repository';
import { provideInfrastructure } from '../infrastructure.providers';
import { ProductHttpRepository } from './product-http.repository';

const URL = `${environment.apiUrl}/products`;
const BAD_REQUEST = { status: 400, statusText: 'Bad Request' };

describe('ProductHttpRepository', () => {
  let repository: ProductRepository;
  let controller: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideInfrastructure(), provideHttpClientTesting()],
    });
    repository = TestBed.inject(ProductRepository);
    controller = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controller.verify());

  it('provideInfrastructure conecta el puerto con el adaptador HTTP', () => {
    expect(repository).toBeInstanceOf(ProductHttpRepository);
  });

  it('getAll desempaqueta data y normaliza las fechas a YYYY-MM-DD', async () => {
    const result = firstValueFrom(repository.getAll());

    controller.expectOne({ method: 'GET', url: URL }).flush({
      data: [
        buildProduct({
          date_release: '2027-02-01T00:00:00.000Z',
          date_revision: '2028-02-01T00:00:00.000Z',
        }),
      ],
    });

    await expect(result).resolves.toEqual([buildProduct()]);
  });

  it('existsById consulta /verification/:id', async () => {
    const result = firstValueFrom(repository.existsById('trj crd'));

    controller.expectOne(`${URL}/verification/trj%20crd`).flush(true);

    await expect(result).resolves.toBe(true);
  });

  it('create envía el producto por POST', async () => {
    const product = buildProduct();
    const result = firstValueFrom(repository.create(product));

    const req = controller.expectOne({ method: 'POST', url: URL });
    expect(req.request.body).toEqual(product);
    req.flush({ message: 'Product added successfully', data: product });

    await expect(result).resolves.toBeUndefined();
  });

  it('update envía el producto por PUT a /:id', async () => {
    const product = buildProduct();
    const result = firstValueFrom(repository.update(product));

    const req = controller.expectOne({ method: 'PUT', url: `${URL}/${product.id}` });
    expect(req.request.body).toEqual(product);
    req.flush({ message: 'Product updated successfully', data: product });

    await expect(result).resolves.toBeUndefined();
  });

  it('delete usa DELETE a /:id', async () => {
    const result = firstValueFrom(repository.delete('trj-crd'));

    controller
      .expectOne({ method: 'DELETE', url: `${URL}/trj-crd` })
      .flush({ message: 'Product removed successfully' });

    await expect(result).resolves.toBeUndefined();
  });

  describe('traducción de errores a errores del dominio', () => {
    it('400 por ID duplicado al crear → DuplicateProductIdError', async () => {
      const result = firstValueFrom(repository.create(buildProduct()));

      controller.expectOne(URL).flush({ message: 'Duplicate identifier found in the database' }, BAD_REQUEST);

      await expect(result).rejects.toEqual(new DuplicateProductIdError('trj-crd'));
    });

    it('400 por validación al crear → InvalidProductError con los campos', async () => {
      const result = firstValueFrom(repository.create(buildProduct()));

      controller
        .expectOne(URL)
        .flush({ message: 'Invalid body', errors: [{ property: 'name' }, { property: 'logo' }] }, BAD_REQUEST);

      await expect(result).rejects.toMatchObject({ fields: ['name', 'logo'] });
    });

    it('400 al editar → InvalidProductError', async () => {
      const result = firstValueFrom(repository.update(buildProduct()));

      controller.expectOne(`${URL}/trj-crd`).flush(null, BAD_REQUEST);

      await expect(result).rejects.toBeInstanceOf(InvalidProductError);
    });

    it('404 al eliminar → ProductNotFoundError', async () => {
      const result = firstValueFrom(repository.delete('no-existe'));

      controller
        .expectOne(`${URL}/no-existe`)
        .flush({ message: 'Not product found with that identifier' }, { status: 404, statusText: 'Not Found' });

      await expect(result).rejects.toBeInstanceOf(ProductNotFoundError);
    });
  });
});
