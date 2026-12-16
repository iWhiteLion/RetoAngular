import { Routes } from '@angular/router';

export const PRODUCTS_ROUTES: Routes = [
  {
    path: '',
    title: 'Productos financieros',
    loadComponent: () =>
      import('./pages/product-list/product-list.page').then((m) => m.ProductListPage),
  },
  {
    path: 'nuevo',
    title: 'Agregar producto',
    loadComponent: () =>
      import('../../components/form-product/form-product.component').then(
        (m) => m.FormProductComponent,
      ),
  },
];
