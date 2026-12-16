import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VerifyProductIdUseCase } from '../../../../application/use-cases/verify-product-id.use-case';
import { of } from 'rxjs';
import { Product } from '../../../../domain/models/product.model';
import { addYears, todayIsoDate } from '../../../../domain/utils/date.utils';
import { buildProduct } from '../../../../../testing/product.fixtures';
import { ProductFormComponent } from './product-form.component';

describe('ProductFormComponent', () => {
  let fixture: ComponentFixture<ProductFormComponent>;
  let element: HTMLElement;
  const verifyProductId = { execute: jest.fn() };

  async function render(product: Product | null = null) {
    TestBed.configureTestingModule({ providers: [{ provide: VerifyProductIdUseCase, useValue: verifyProductId }] });
    fixture = TestBed.createComponent(ProductFormComponent);
    fixture.componentRef.setInput('product', product);
    fixture.detectChanges();
    element = fixture.nativeElement;
  }

  const input = (id: string) => element.querySelector(`#${id}`) as HTMLInputElement;
  const errors = () =>
    Array.from(element.querySelectorAll('.form-field__error')).map((e) => e.textContent);
  const submitButton = () => element.querySelector('button[type="submit"]') as HTMLButtonElement;
  const resetButton = () => element.querySelector('button[type="button"]') as HTMLButtonElement;

  function type(id: string, value: string) {
    const field = input(id);
    field.value = value;
    field.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  beforeEach(() => {
    jest.useFakeTimers();
    verifyProductId.execute.mockReset().mockReturnValue(of(false));
  });

  afterEach(() => jest.useRealTimers());

  describe('modo creación', () => {
    beforeEach(() => render());

    it('muestra el botón Agregar y todos los campos habilitados', () => {
      expect(submitButton().textContent?.trim()).toBe('Agregar');
      expect(input('id').disabled).toBe(false);
      expect(input('date_revision').readOnly).toBe(true);
    });

    it('no emite y muestra los errores si el formulario es inválido', async () => {
      const save = jest.fn();
      fixture.componentInstance.save.subscribe(save);

      submitButton().click();
      fixture.detectChanges();

      expect(save).not.toHaveBeenCalled();
      expect(errors()).toHaveLength(6);
      expect(errors()).toContain('Este campo es requerido!');
    });

    it('calcula la fecha de revisión un año después de la liberación', () => {
      type('date_release', '2030-05-10');

      expect(input('date_revision').value).toBe('2031-05-10');
    });

    it('limpia la fecha de revisión si la liberación se borra', () => {
      type('date_release', '2030-05-10');
      type('date_release', '');

      expect(input('date_revision').value).toBe('');
    });

    it('emite el producto cuando todos los campos son válidos', async () => {
      const save = jest.fn();
      fixture.componentInstance.save.subscribe(save);
      const release = addYears(todayIsoDate(), 1);

      type('id', 'nuevo-1');
      type('name', 'Tarjeta Oro');
      type('description', 'Tarjeta de credito con beneficios');
      type('logo', 'https://example.com/logo.png');
      type('date_release', release);
      jest.advanceTimersByTime(400);
      submitButton().click();

      expect(verifyProductId.execute).toHaveBeenCalledWith('nuevo-1');
      expect(save).toHaveBeenCalledWith({
        id: 'nuevo-1',
        name: 'Tarjeta Oro',
        description: 'Tarjeta de credito con beneficios',
        logo: 'https://example.com/logo.png',
        date_release: release,
        date_revision: addYears(release, 1),
      });
    });

    it('muestra el error si el id ya existe', async () => {
      verifyProductId.execute.mockReturnValue(of(true));

      type('id', 'trj-crd');
      jest.advanceTimersByTime(400);
      fixture.detectChanges();

      expect(errors()).toEqual(['ID no válido! Ya existe un producto con este ID.']);
    });

    it('Reiniciar limpia el formulario', async () => {
      type('name', 'Tarjeta Oro');

      resetButton().click();
      fixture.detectChanges();

      expect(input('name').value).toBe('');
      expect(errors()).toHaveLength(0);
    });
  });

  describe('modo edición', () => {
    const product = buildProduct();

    beforeEach(() => render(product));

    it('carga los valores y deshabilita el ID', () => {
      expect(submitButton().textContent?.trim()).toBe('Actualizar');
      expect(input('id').disabled).toBe(true);
      expect(input('id').value).toBe(product.id);
      expect(input('name').value).toBe(product.name);
      expect(verifyProductId.execute).not.toHaveBeenCalled();
    });

    it('emite el producto con el ID aunque el campo esté deshabilitado', () => {
      const save = jest.fn();
      fixture.componentInstance.save.subscribe(save);

      type('name', 'Nombre actualizado');
      submitButton().click();

      expect(save).toHaveBeenCalledWith({ ...product, name: 'Nombre actualizado' });
    });

    it('Reiniciar vuelve a los valores originales del producto', () => {
      type('name', 'Otro nombre');

      resetButton().click();

      expect(input('name').value).toBe(product.name);
      expect(input('id').disabled).toBe(true);
    });

    it('deshabilita los botones mientras se guarda', async () => {
      fixture.componentRef.setInput('saving', true);
      fixture.detectChanges();

      expect(submitButton().disabled).toBe(true);
      expect(resetButton().disabled).toBe(true);
    });
  });
});
