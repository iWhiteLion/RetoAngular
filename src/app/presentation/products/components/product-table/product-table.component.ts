import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Product } from '../../../../domain/models/product.model';
import { IsoDatePipe } from '../../../shared/pipes/iso-date.pipe';
import { ProductActionsMenuComponent } from '../product-actions-menu/product-actions-menu.component';
import { ProductAvatarComponent } from '../product-avatar/product-avatar.component';

/** Tabla de productos (presentacional): solo recibe datos y emite eventos. */
@Component({
  selector: 'app-product-table',
  imports: [IsoDatePipe, ProductAvatarComponent, ProductActionsMenuComponent],
  templateUrl: './product-table.component.html',
  styleUrl: './product-table.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductTableComponent {
  readonly products = input.required<Product[]>();
  readonly edit = output<Product>();
  readonly delete = output<Product>();
}
