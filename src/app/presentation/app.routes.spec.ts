import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of } from 'rxjs';
import { VerifyProductIdUseCase } from '../application/use-cases/verify-product-id.use-case';
import { routes } from './app.routes';
import { ProductStore } from './products/state/product.store';
import { ProductFormPage } from './products/pages/product-form/product-form.page';
import { ProductListPage } from './products/pages/product-list/product-list.page';

describe('routes', () => {
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        { provide: VerifyProductIdUseCase, useValue: { execute: jest.fn(() => of(false)) } },
        {
          provide: ProductStore,
          useValue: {
            products: signal([]),
            loading: signal(false),
            error: signal(null),
            hasError: signal(false),
            load: jest.fn(),
            findById: jest.fn(() => of(undefined)),
          },
        },
      ],
    });
    harness = await RouterTestingHarness.create();
  });

  it.each([
    ['/', ProductListPage],
    ['/ruta-inexistente', ProductListPage],
    ['/productos/nuevo', ProductFormPage],
    ['/productos/trj-crd/editar', ProductFormPage],
  ])('%s carga la página correcta', async (url, page) => {
    await expect(harness.navigateByUrl(url)).resolves.toBeInstanceOf(page);
  });
});
