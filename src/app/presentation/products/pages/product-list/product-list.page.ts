import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Product } from '../../../../domain/models/product.model';
import { filterProducts } from '../../../../domain/rules/product.rules';
import { toUserMessage } from '../../../shared/errors/error-message';
import { NotificationService } from '../../../shared/notifications/notification.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { ProductTableSkeletonComponent } from '../../components/product-table-skeleton/product-table-skeleton.component';
import { ProductTableComponent } from '../../components/product-table/product-table.component';
import { ProductStore } from '../../state/product.store';

export const PAGE_SIZE_OPTIONS = [5, 10, 20] as const;

@Component({
  selector: 'app-product-list-page',
  imports: [RouterLink, ProductTableComponent, ProductTableSkeletonComponent, ConfirmDialogComponent],
  templateUrl: './product-list.page.html',
  styleUrl: './product-list.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductListPage implements OnInit {
  protected readonly store = inject(ProductStore);
  private readonly router = inject(Router);
  private readonly notifications = inject(NotificationService);

  protected readonly pageSizeOptions = PAGE_SIZE_OPTIONS;
  protected readonly searchTerm = signal('');
  protected readonly pageSize = signal<number>(PAGE_SIZE_OPTIONS[0]);
  protected readonly productToDelete = signal<Product | null>(null);
  protected readonly deleting = signal(false);

  protected readonly filteredProducts = computed(() =>
    filterProducts(this.store.products(), this.searchTerm()),
  );

  protected readonly loadErrorMessage = computed(() => toUserMessage(this.store.error()));

  protected readonly visibleProducts = computed(() =>
    this.filteredProducts().slice(0, this.pageSize()),
  );

  ngOnInit(): void {
    this.store.load();
  }

  protected onSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  protected onPageSizeChange(event: Event): void {
    this.pageSize.set(Number((event.target as HTMLSelectElement).value));
  }

  protected retry(): void {
    this.store.load();
  }

  protected onEdit(product: Product): void {
    this.router.navigate(['/productos', product.id, 'editar']);
  }

  protected onDeleteRequest(product: Product): void {
    this.productToDelete.set(product);
  }

  protected cancelDelete(): void {
    this.productToDelete.set(null);
  }

  protected confirmDelete(product: Product): void {
    this.deleting.set(true);
    this.store
      .remove(product.id)
      .pipe(
        finalize(() => {
          this.deleting.set(false);
          this.productToDelete.set(null);
        }),
      )
      .subscribe({
        next: () => this.notifications.success(`Producto "${product.name}" eliminado.`),
        error: (error: unknown) => this.notifications.error(toUserMessage(error)),
      });
  }
}
