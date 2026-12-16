import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { Product } from '../../../../domain/models/product.model';
import { toUserMessage } from '../../../shared/errors/error-message';
import { NotificationService } from '../../../shared/notifications/notification.service';
import { ProductFormComponent } from '../../components/product-form/product-form.component';
import { ProductStore } from '../../state/product.store';

const LIST_ROUTE = '/productos';

/** Contenedor de las pantallas "Agregar" y "Editar": carga el producto y coordina el guardado. */
@Component({
  selector: 'app-product-form-page',
  imports: [ProductFormComponent],
  templateUrl: './product-form.page.html',
  styleUrl: './product-form.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductFormPage implements OnInit {
  /** Parámetro de ruta `:id` (solo en edición), enlazado con `withComponentInputBinding`. */
  readonly id = input<string>();

  private readonly store = inject(ProductStore);
  private readonly router = inject(Router);
  private readonly notifications = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly product = signal<Product | null>(null);
  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly isEdit = computed(() => !!this.id());

  ngOnInit(): void {
    const id = this.id();
    if (id) {
      this.loadProduct(id);
    }
  }

  protected onSave(product: Product): void {
    const request$ = this.isEdit() ? this.store.update(product) : this.store.create(product);
    this.saving.set(true);
    request$
      .pipe(
        finalize(() => this.saving.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => {
          this.notifications.success(
            this.isEdit() ? 'Producto actualizado correctamente.' : 'Producto agregado correctamente.',
          );
          this.router.navigateByUrl(LIST_ROUTE);
        },
        error: (error: unknown) => this.notifications.error(toUserMessage(error)),
      });
  }

  private loadProduct(id: string): void {
    this.loading.set(true);
    this.store
      .findById(id)
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (product) => {
          if (product) {
            this.product.set(product);
            return;
          }
          this.notifications.error(`No existe un producto con el ID "${id}".`);
          this.router.navigateByUrl(LIST_ROUTE);
        },
        error: (error: unknown) => {
          this.notifications.error(toUserMessage(error));
          this.router.navigateByUrl(LIST_ROUTE);
        },
      });
  }
}
