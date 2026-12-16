import { Component, input, output } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Product } from '../../../../domain/models/product.model';
import { ConnectionError, DuplicateProductIdError } from '../../../../domain/errors/product.errors';
import { NotificationService } from '../../../shared/notifications/notification.service';
import { ProductFormComponent } from '../../components/product-form/product-form.component';
import { ProductStore } from '../../state/product.store';
import { buildProduct } from '../../../../../testing/product.fixtures';
import { ProductFormPage } from './product-form.page';

/** Sustituto del formulario: la página solo coordina, no valida. */
@Component({ selector: 'app-product-form', template: '' })
class ProductFormStubComponent {
  readonly product = input<Product | null>(null);
  readonly saving = input(false);
  readonly save = output<Product>();
}

describe('ProductFormPage', () => {
  let fixture: ComponentFixture<ProductFormPage>;
  let navigateByUrl: jest.SpyInstance;
  const store = { create: jest.fn(), update: jest.fn(), findById: jest.fn() };
  const notifications = { success: jest.fn(), error: jest.fn() };
  const product = buildProduct();

  async function render(id?: string) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: ProductStore, useValue: store },
        { provide: NotificationService, useValue: notifications },
      ],
    }).overrideComponent(ProductFormPage, {
      remove: { imports: [ProductFormComponent] },
      add: { imports: [ProductFormStubComponent] },
    });
    navigateByUrl = jest.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(ProductFormPage);
    if (id) {
      fixture.componentRef.setInput('id', id);
    }
    await fixture.whenStable();
  }

  const form = () =>
    fixture.debugElement.query(By.directive(ProductFormStubComponent))
      ?.componentInstance as ProductFormStubComponent | undefined;
  const title = () => (fixture.nativeElement as HTMLElement).querySelector('h1')?.textContent;

  beforeEach(() => jest.resetAllMocks());

  describe('crear', () => {
    beforeEach(() => render());

    it('muestra el formulario de registro vacío', () => {
      expect(title()).toBe('Formulario de Registro');
      expect(form()?.product()).toBeNull();
    });

    it('guarda, notifica y vuelve al listado', async () => {
      store.create.mockReturnValue(of(undefined));

      form()!.save.emit(product);
      await fixture.whenStable();

      expect(store.create).toHaveBeenCalledWith(product);
      expect(notifications.success).toHaveBeenCalledWith('Producto agregado correctamente.');
      expect(navigateByUrl).toHaveBeenCalledWith('/productos');
      expect(form()?.saving()).toBe(false);
    });

    it('muestra el error del dominio y se queda en el formulario', async () => {
      store.create.mockReturnValue(throwError(() => new DuplicateProductIdError(product.id)));

      form()!.save.emit(product);
      await fixture.whenStable();

      expect(notifications.error).toHaveBeenCalledWith('Ya existe un producto con el ID "trj-crd".');
      expect(navigateByUrl).not.toHaveBeenCalled();
    });
  });

  describe('editar', () => {
    it('carga el producto y lo actualiza', async () => {
      store.findById.mockReturnValue(of(product));
      store.update.mockReturnValue(of(undefined));
      await render(product.id);

      expect(title()).toBe('Editar Producto');
      expect(store.findById).toHaveBeenCalledWith(product.id);
      expect(form()?.product()).toEqual(product);

      form()!.save.emit({ ...product, name: 'Nuevo nombre' });
      await fixture.whenStable();

      expect(store.update).toHaveBeenCalledWith({ ...product, name: 'Nuevo nombre' });
      expect(notifications.success).toHaveBeenCalledWith('Producto actualizado correctamente.');
    });

    it('vuelve al listado si el producto no existe', async () => {
      store.findById.mockReturnValue(of(undefined));
      await render('no-existe');

      expect(notifications.error).toHaveBeenCalledWith('No existe un producto con el ID "no-existe".');
      expect(navigateByUrl).toHaveBeenCalledWith('/productos');
      expect(form()).toBeUndefined();
    });

    it('vuelve al listado si la carga falla', async () => {
      store.findById.mockReturnValue(throwError(() => new ConnectionError()));
      await render('trj-crd');

      expect(notifications.error).toHaveBeenCalledWith(
        'No se pudo conectar con el servidor. Verifica tu conexión e inténtalo de nuevo.',
      );
      expect(navigateByUrl).toHaveBeenCalledWith('/productos');
    });
  });
});
