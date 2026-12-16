import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductAvatarComponent } from './product-avatar.component';

describe('ProductAvatarComponent', () => {
  let fixture: ComponentFixture<ProductAvatarComponent>;

  async function render(logo: string, name = 'Tarjeta de Credito') {
    fixture = TestBed.createComponent(ProductAvatarComponent);
    fixture.componentRef.setInput('logo', logo);
    fixture.componentRef.setInput('name', name);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('muestra la imagen del logo', async () => {
    const element = await render('https://example.com/logo.png');

    const img = element.querySelector('img') as HTMLImageElement;
    expect(img.src).toBe('https://example.com/logo.png');
    expect(img.alt).toBe('Logo de Tarjeta de Credito');
  });

  it('muestra las iniciales si la imagen no carga', async () => {
    const element = await render('https://example.com/roto.png');

    element.querySelector('img')!.dispatchEvent(new Event('error'));
    await fixture.whenStable();

    expect(element.querySelector('img')).toBeNull();
    expect(element.querySelector('.avatar--initials')?.textContent?.trim()).toBe('Td');
  });

  it('muestra las iniciales si no hay logo', async () => {
    const element = await render('', 'cuenta ahorros');

    expect(element.querySelector('.avatar--initials')?.textContent?.trim()).toBe('ca');
  });
});
