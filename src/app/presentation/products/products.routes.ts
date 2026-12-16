import { Routes } from '@angular/router';

const loadFormPage = () =>
  import('./pages/product-form/product-form.page').then((m) => m.ProductFormPage);

export const PRODUCTS_ROUTES: Routes = [
  {
    path: '',
    title: 'Productos financieros',
    loadComponent: () =>
      import('./pages/product-list/product-list.page').then((m) => m.ProductListPage),
  },
  { path: 'nuevo', title: 'Agregar producto', loadComponent: loadFormPage },
  { path: ':id/editar', title: 'Editar producto', loadComponent: loadFormPage },
];
