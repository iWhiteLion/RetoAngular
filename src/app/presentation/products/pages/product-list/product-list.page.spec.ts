import { computed, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Product } from '../../../../domain/models/product.model';
import { ConnectionError, ProductNotFoundError } from '../../../../domain/errors/product.errors';
import { NotificationService } from '../../../shared/notifications/notification.service';
import { ProductStore } from '../../state/product.store';
import { buildProduct } from '../../../../../testing/product.fixtures';
import { ProductListPage } from './product-list.page';

function createStoreMock(initial: Product[]) {
  const products = signal(initial);
  const error = signal<unknown>(null);
  return {
    products,
    loading: signal(false),
    error,
    hasError: computed(() => error() !== null),
    isEmpty: computed(() => products().length === 0),
    load: jest.fn(),
    remove: jest.fn(),
  };
}

const PRODUCTS = Array.from({ length: 12 }, (_, index) =>
  buildProduct({ id: `id-${index}`, name: `Producto ${index}`, description: `Descripcion ${index}` }),
);

describe('ProductListPage', () => {
  let fixture: ComponentFixture<ProductListPage>;
  let element: HTMLElement;
  let store: ReturnType<typeof createStoreMock>;
  const notifications = { success: jest.fn(), error: jest.fn() };

  async function render(products: Product[] = PRODUCTS) {
    store = createStoreMock(products);
    notifications.success.mockReset();
    notifications.error.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: ProductStore, useValue: store },
        { provide: NotificationService, useValue: notifications },
      ],
    });
    fixture = TestBed.createComponent(ProductListPage);
    await fixture.whenStable();
    element = fixture.nativeElement;
  }

  const rows = () => element.querySelectorAll('tbody tr');
  const resultsText = () => element.querySelector('.card__footer span')?.textContent;

  async function search(term: string) {
    const input = element.querySelector('#search') as HTMLInputElement;
    input.value = term;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  it('carga los productos al iniciar y muestra 5 por defecto', async () => {
    await render();

    expect(store.load).toHaveBeenCalled();
    expect(rows()).toHaveLength(5);
    expect(resultsText()).toBe('5 Resultados');
  });

  it('cambia la cantidad de registros mostrados', async () => {
    await render();
    const select = element.querySelector('#page-size') as HTMLSelectElement;

    select.value = '10';
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();

    expect(rows()).toHaveLength(10);
    expect(resultsText()).toBe('10 Resultados');
  });

  it('filtra por nombre, descripción o id sin distinguir mayúsculas', async () => {
    await render();

    await search('  PRODUCTO 11 ');
    expect(rows()).toHaveLength(1);
    expect(rows()[0].textContent).toContain('Producto 11');

    await search('descripcion 3');
    expect(rows()).toHaveLength(1);

    await search('id-1');
    expect(rows()).toHaveLength(3);
  });

  it('informa cuando la búsqueda no tiene resultados', async () => {
    await render();

    await search('zzz');

    expect(element.querySelector('.state')?.textContent).toContain('No se encontraron productos para "zzz"');
    expect(resultsText()).toBe('0 Resultados');
  });

  it('informa cuando no hay productos', async () => {
    await render([]);

    expect(element.querySelector('.state')?.textContent).toContain('Aún no hay productos registrados.');
  });

  it('muestra el skeleton mientras carga', async () => {
    await render();
    store.loading.set(true);
    await fixture.whenStable();

    expect(element.querySelector('app-product-table-skeleton')).not.toBeNull();
    expect(element.querySelector('app-product-table')).toBeNull();
  });

  it('muestra el error de carga y permite reintentar', async () => {
    await render();
    store.error.set(new ConnectionError());
    await fixture.whenStable();

    expect(element.querySelector('.state--error')?.textContent).toContain(
      'No pudimos cargar los productos. No se pudo conectar con el servidor.',
    );
    const retry = element.querySelector('.state--error button') as HTMLButtonElement;
    retry.click();

    expect(store.load).toHaveBeenCalledTimes(2);
  });

  it('el botón Agregar navega al formulario', async () => {
    await render();

    const link = element.querySelector('a.btn--primary') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('/productos/nuevo');
  });

  it('Editar navega a la pantalla de edición', async () => {
    await render();
    const navigate = jest.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    await openMenuAndSelect(0, 'Editar');

    expect(navigate).toHaveBeenCalledWith(['/productos', 'id-0', 'editar']);
  });

  describe('eliminar', () => {
    beforeEach(async () => {
      await render();
      await openMenuAndSelect(1, 'Eliminar');
    });

    const dialog = () => element.querySelector('app-confirm-dialog');
    const dialogButton = (label: string) =>
      Array.from(dialog()!.querySelectorAll('button')).find((b) => b.textContent?.trim() === label)!;

    it('muestra el modal con el nombre del producto', () => {
      expect(dialog()?.textContent).toContain('¿Estás seguro de eliminar el producto Producto 1?');
    });

    it('Cancelar solo cierra el modal', async () => {
      dialogButton('Cancelar').click();
      await fixture.whenStable();

      expect(dialog()).toBeNull();
      expect(store.remove).not.toHaveBeenCalled();
    });

    it('Confirmar elimina el producto y notifica', async () => {
      store.remove.mockReturnValue(of(undefined));

      dialogButton('Confirmar').click();
      await fixture.whenStable();

      expect(store.remove).toHaveBeenCalledWith('id-1');
      expect(notifications.success).toHaveBeenCalledWith('Producto "Producto 1" eliminado.');
      expect(dialog()).toBeNull();
    });

    it('notifica el error y cierra el modal si la eliminación falla', async () => {
      store.remove.mockReturnValue(throwError(() => new ProductNotFoundError()));

      dialogButton('Confirmar').click();
      await fixture.whenStable();

      expect(notifications.success).not.toHaveBeenCalled();
      expect(notifications.error).toHaveBeenCalledWith('El producto no existe o ya fue eliminado.');
      expect(dialog()).toBeNull();
    });
  });

  async function openMenuAndSelect(rowIndex: number, label: string) {
    element.querySelectorAll<HTMLButtonElement>('.menu__trigger')[rowIndex].click();
    await fixture.whenStable();
    const item = Array.from(element.querySelectorAll<HTMLButtonElement>('.menu__item')).find(
      (button) => button.textContent?.trim() === label,
    )!;
    item.click();
    await fixture.whenStable();
  }
});
