import { HttpTestingController } from '@angular/common/http/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { buildProduct } from '../../../testing/product.fixtures';
import {
  DuplicateProductIdError,
  ProductModificationForbiddenError,
  ProductNotFoundError,
} from '../../domain/errors/product.errors';
import { ProductRepository } from '../../domain/repositories/product.repository';
import { provideInfrastructure } from '../infrastructure.providers';
import { ProductHttpRepository } from './product-http.repository';

const URL = `${environment.apiUrl}/products`;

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

  it('getAll normaliza las fechas a YYYY-MM-DD', async () => {
    const result = firstValueFrom(repository.getAll());

    controller.expectOne({ method: 'GET', url: URL }).flush([
      buildProduct({
        date_release: '2027-02-01T00:00:00.000+00:00',
        date_revision: '2028-02-01T00:00:00.000+00:00',
      }),
    ]);

    await expect(result).resolves.toEqual([buildProduct()]);
  });

  it('existsById consulta /verification?id=', async () => {
    const result = firstValueFrom(repository.existsById('trj-crd'));

    controller.expectOne(`${URL}/verification?id=trj-crd`).flush(true);

    await expect(result).resolves.toBe(true);
  });

  it('create envía el producto por POST', async () => {
    const product = buildProduct();
    const result = firstValueFrom(repository.create(product));

    const req = controller.expectOne({ method: 'POST', url: URL });
    expect(req.request.body).toEqual(product);
    req.flush(product);

    await expect(result).resolves.toBeUndefined();
  });

  it('update envía el producto por PUT con el id en el cuerpo', async () => {
    const product = buildProduct();
    const result = firstValueFrom(repository.update(product));

    const req = controller.expectOne({ method: 'PUT', url: URL });
    expect(req.request.body).toEqual(product);
    req.flush(product);

    await expect(result).resolves.toBeUndefined();
  });

  it('delete usa DELETE con el id como parámetro', async () => {
    const result = firstValueFrom(repository.delete('trj-crd'));

    controller.expectOne({ method: 'DELETE', url: `${URL}?id=trj-crd` }).flush('Product successfully removed');

    await expect(result).resolves.toBeUndefined();
  });

  describe('traducción de errores a errores del dominio', () => {
    it('206 → InvalidProductError con los campos rechazados', async () => {
      const result = firstValueFrom(repository.create(buildProduct()));

      controller
        .expectOne(URL)
        .flush({ name: 'no debe ser nulo', logo: 'no debe ser nulo' }, { status: 206, statusText: 'Partial Content' });

      await expect(result).rejects.toMatchObject({ fields: ['name', 'logo'] });
    });

    it('206 sin cuerpo → InvalidProductError sin campos', async () => {
      const result = firstValueFrom(repository.update(buildProduct()));

      controller.expectOne(URL).flush(null, { status: 206, statusText: 'Partial Content' });

      await expect(result).rejects.toMatchObject({ fields: [] });
    });

    it('400 al crear → DuplicateProductIdError', async () => {
      const result = firstValueFrom(repository.create(buildProduct()));

      controller.expectOne(URL).flush('Product id already exists', { status: 400, statusText: 'Bad Request' });

      await expect(result).rejects.toEqual(new DuplicateProductIdError('trj-crd'));
    });

    it('401 al eliminar → ProductModificationForbiddenError', async () => {
      const result = firstValueFrom(repository.delete('trj-crd'));

      controller
        .expectOne(`${URL}?id=trj-crd`)
        .flush('You must be the owner', { status: 401, statusText: 'Unauthorized' });

      await expect(result).rejects.toBeInstanceOf(ProductModificationForbiddenError);
    });

    it('404 → ProductNotFoundError', async () => {
      const result = firstValueFrom(repository.update(buildProduct()));

      controller.expectOne(URL).flush('Not product found with that id', { status: 404, statusText: 'Not Found' });

      await expect(result).rejects.toBeInstanceOf(ProductNotFoundError);
    });
  });
});
