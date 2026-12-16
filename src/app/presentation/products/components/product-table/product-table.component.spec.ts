import { ComponentFixture, TestBed } from '@angular/core/testing';
import { buildProduct } from '../../../../../testing/product.fixtures';
import { ProductTableComponent } from './product-table.component';

describe('ProductTableComponent', () => {
  let fixture: ComponentFixture<ProductTableComponent>;
  let element: HTMLElement;
  const products = [
    buildProduct({ id: 'one', name: 'Producto uno' }),
    buildProduct({ id: 'two', name: 'Producto dos' }),
  ];

  beforeEach(async () => {
    fixture = TestBed.createComponent(ProductTableComponent);
    fixture.componentRef.setInput('products', products);
    await fixture.whenStable();
    element = fixture.nativeElement;
  });

  it('muestra una fila por producto con las fechas formateadas', () => {
    const rows = element.querySelectorAll('tbody tr');

    expect(rows).toHaveLength(2);
    expect(rows[0].textContent).toContain('Producto uno');
    expect(rows[0].textContent).toContain('01/02/2027');
    expect(rows[0].textContent).toContain('01/02/2028');
  });

  it('reenvía las acciones del menú con el producto', async () => {
    const edit = jest.fn();
    const remove = jest.fn();
    fixture.componentInstance.edit.subscribe(edit);
    fixture.componentInstance.delete.subscribe(remove);

    const triggers = element.querySelectorAll<HTMLButtonElement>('.menu__trigger');
    triggers[1].click();
    await fixture.whenStable();
    element.querySelectorAll<HTMLButtonElement>('.menu__item')[0].click();

    triggers[0].click();
    await fixture.whenStable();
    element.querySelectorAll<HTMLButtonElement>('.menu__item')[1].click();

    expect(edit).toHaveBeenCalledWith(products[1]);
    expect(remove).toHaveBeenCalledWith(products[0]);
  });
});
