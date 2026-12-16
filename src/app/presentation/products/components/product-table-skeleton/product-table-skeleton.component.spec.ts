import { TestBed } from '@angular/core/testing';
import { ProductTableSkeletonComponent } from './product-table-skeleton.component';

describe('ProductTableSkeletonComponent', () => {
  it('dibuja una fila de encabezado más la cantidad de filas indicada', async () => {
    const fixture = TestBed.createComponent(ProductTableSkeletonComponent);
    fixture.componentRef.setInput('rows', 3);
    await fixture.whenStable();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelectorAll('.skeleton__row')).toHaveLength(4);
    expect(element.querySelector('[role="status"]')?.getAttribute('aria-label')).toBe(
      'Cargando productos',
    );
  });
});
