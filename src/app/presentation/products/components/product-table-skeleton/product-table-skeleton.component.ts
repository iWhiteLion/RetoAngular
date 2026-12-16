import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Pantalla de precarga que imita la forma de la tabla mientras llegan los datos. */
@Component({
  selector: 'app-product-table-skeleton',
  template: `
    <div class="skeleton" role="status" aria-label="Cargando productos">
      <div class="skeleton__row skeleton__row--header">
        <span class="bone bone--circle-space"></span>
        @for (column of columns; track $index) {
          <span class="bone"></span>
        }
      </div>
      @for (row of rowList(); track row) {
        <div class="skeleton__row">
          <span class="bone bone--circle"></span>
          @for (column of columns; track $index) {
            <span class="bone"></span>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .skeleton__row {
      display: grid;
      grid-template-columns: 2.25rem repeat(4, 1fr);
      gap: 1.5rem;
      align-items: center;
      padding: 0.75rem 1rem;
      border-bottom: 1px solid var(--color-border-light);
    }
    .skeleton__row--header {
      background-color: #f9fafb;
    }
    .bone {
      height: 0.75rem;
      border-radius: 4px;
      background: linear-gradient(90deg, var(--color-skeleton) 25%, #f3f4f6 50%, var(--color-skeleton) 75%);
      background-size: 200% 100%;
      animation: shimmer 1.2s infinite linear;
    }
    .bone--circle {
      width: 2.25rem;
      height: 2.25rem;
      border-radius: 50%;
    }
    .bone--circle-space {
      visibility: hidden;
    }
    @keyframes shimmer {
      to {
        background-position: -200% 0;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductTableSkeletonComponent {
  readonly rows = input(5);

  protected readonly columns = [1, 2, 3, 4];
  protected readonly rowList = computed(() => Array.from({ length: this.rows() }, (_, index) => index));
}
