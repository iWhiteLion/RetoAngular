import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormFieldComponent } from './form-field.component';

@Component({
  imports: [FormFieldComponent, ReactiveFormsModule],
  template: `
    <app-form-field label="Nombre" fieldId="name" [control]="control">
      <input id="name" class="input" [formControl]="control" />
    </app-form-field>
  `,
})
class HostComponent {
  control = new FormControl('', [Validators.required, Validators.minLength(5)]);
}

describe('FormFieldComponent', () => {
  async function setup() {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    return {
      fixture,
      element,
      field: () => element.querySelector('app-form-field') as HTMLElement,
      error: () => element.querySelector('.form-field__error'),
    };
  }

  it('muestra la etiqueta asociada al input', async () => {
    const { element } = await setup();

    const label = element.querySelector('label') as HTMLLabelElement;
    expect(label.textContent).toBe('Nombre');
    expect(label.htmlFor).toBe('name');
  });

  it('no muestra errores hasta que el campo se toca', async () => {
    const { error, field } = await setup();

    expect(error()).toBeNull();
    expect(field().classList).not.toContain('form-field--invalid');
  });

  it('muestra el error cuando el control se marca como tocado', async () => {
    const { fixture, error, field } = await setup();

    fixture.componentInstance.control.markAsTouched();
    await fixture.whenStable();

    expect(error()?.textContent).toBe('Este campo es requerido!');
    expect(field().classList).toContain('form-field--invalid');
  });

  it('actualiza el mensaje mientras el usuario escribe', async () => {
    const { fixture, element, error } = await setup();
    const input = element.querySelector('input') as HTMLInputElement;

    input.value = 'abc';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(error()?.textContent).toBe('Debe tener al menos 5 caracteres.');

    input.value = 'abcdef';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(error()).toBeNull();
  });
});
