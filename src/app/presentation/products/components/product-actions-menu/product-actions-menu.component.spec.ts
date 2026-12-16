import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductActionsMenuComponent } from './product-actions-menu.component';

describe('ProductActionsMenuComponent', () => {
  let fixture: ComponentFixture<ProductActionsMenuComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(ProductActionsMenuComponent);
    fixture.componentRef.setInput('productName', 'Tarjeta');
    await fixture.whenStable();
    element = fixture.nativeElement;
  });

  const trigger = () => element.querySelector('.menu__trigger') as HTMLButtonElement;
  const menu = () => element.querySelector('[role="menu"]');

  async function open() {
    trigger().click();
    await fixture.whenStable();
  }

  it('abre y cierra el menú con el botón', async () => {
    expect(trigger().getAttribute('aria-label')).toBe('Acciones para Tarjeta');

    await open();
    expect(menu()).not.toBeNull();
    expect(trigger().getAttribute('aria-expanded')).toBe('true');

    await open();
    expect(menu()).toBeNull();
  });

  it('emite la acción elegida y se cierra', async () => {
    const edit = jest.fn();
    const remove = jest.fn();
    fixture.componentInstance.edit.subscribe(edit);
    fixture.componentInstance.delete.subscribe(remove);

    await open();
    element.querySelectorAll<HTMLButtonElement>('.menu__item')[0].click();
    await fixture.whenStable();
    expect(edit).toHaveBeenCalled();
    expect(menu()).toBeNull();

    await open();
    element.querySelectorAll<HTMLButtonElement>('.menu__item')[1].click();
    expect(remove).toHaveBeenCalled();
  });

  it('se cierra con un clic fuera o con Escape', async () => {
    await open();
    document.body.click();
    await fixture.whenStable();
    expect(menu()).toBeNull();

    await open();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();
    expect(menu()).toBeNull();
  });

  it('un clic dentro del componente no lo cierra', async () => {
    await open();

    menu()!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await fixture.whenStable();

    expect(menu()).not.toBeNull();
  });
});
