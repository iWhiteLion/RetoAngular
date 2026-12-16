import { TestBed } from '@angular/core/testing';
import { NotificationService } from '../../notifications/notification.service';
import { ToastContainerComponent } from './toast-container.component';

describe('ToastContainerComponent', () => {
  it('muestra las notificaciones y permite cerrarlas', async () => {
    const fixture = TestBed.createComponent(ToastContainerComponent);
    const notifications = TestBed.inject(NotificationService);
    notifications.error('Algo falló');
    await fixture.whenStable();

    const toast = fixture.nativeElement.querySelector('.toast') as HTMLElement;
    expect(toast.textContent).toContain('Algo falló');
    expect(toast.classList).toContain('toast--error');

    (toast.querySelector('button') as HTMLButtonElement).click();
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.toast')).toBeNull();
  });
});
