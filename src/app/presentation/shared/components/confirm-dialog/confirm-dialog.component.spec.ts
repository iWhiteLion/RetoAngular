import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmDialogComponent } from './confirm-dialog.component';

describe('ConfirmDialogComponent', () => {
  let fixture: ComponentFixture<ConfirmDialogComponent>;
  let element: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfirmDialogComponent);
    fixture.componentRef.setInput('message', '¿Eliminar el producto X?');
    fixture.detectChanges();
    element = fixture.nativeElement;
  });

  const buttons = () => element.querySelectorAll<HTMLButtonElement>('button');

  it('abre el dialog como modal y muestra el mensaje', () => {
    const dialog = element.querySelector('dialog')!;
    expect(dialog.open).toBe(true);
    expect(dialog.textContent).toContain('¿Eliminar el producto X?');
    expect(buttons()[0].textContent?.trim()).toBe('Cancelar');
    expect(buttons()[1].textContent?.trim()).toBe('Confirmar');
  });

  it('emite confirmed y cancelled', () => {
    const confirmed = jest.fn();
    const cancelled = jest.fn();
    fixture.componentInstance.confirmed.subscribe(confirmed);
    fixture.componentInstance.cancelled.subscribe(cancelled);

    buttons()[1].click();
    buttons()[0].click();

    expect(confirmed).toHaveBeenCalledTimes(1);
    expect(cancelled).toHaveBeenCalledTimes(1);
  });

  it('la tecla Escape cancela, salvo mientras está ocupado', () => {
    const cancelled = jest.fn();
    fixture.componentInstance.cancelled.subscribe(cancelled);
    const dialog = element.querySelector('dialog')!;

    dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
    expect(cancelled).toHaveBeenCalledTimes(1);

    fixture.componentRef.setInput('busy', true);
    fixture.detectChanges();
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }));

    expect(cancelled).toHaveBeenCalledTimes(1);
    expect(buttons()[1].disabled).toBe(true);
  });
});
