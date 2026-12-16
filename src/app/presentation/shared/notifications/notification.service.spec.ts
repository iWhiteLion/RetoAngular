import { TestBed } from '@angular/core/testing';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(() => {
    jest.useFakeTimers();
    service = TestBed.inject(NotificationService);
  });

  afterEach(() => jest.useRealTimers());

  it('agrega mensajes de éxito y de error', () => {
    service.success('Guardado');
    service.error('Falló');

    expect(service.notifications()).toEqual([
      { id: 1, type: 'success', message: 'Guardado' },
      { id: 2, type: 'error', message: 'Falló' },
    ]);
  });

  it('permite cerrar un mensaje', () => {
    service.success('Guardado');

    service.dismiss(service.notifications()[0].id);

    expect(service.notifications()).toEqual([]);
  });

  it('cierra los mensajes automáticamente', () => {
    service.error('Falló');

    jest.advanceTimersByTime(4000);

    expect(service.notifications()).toEqual([]);
  });
});
