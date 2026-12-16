import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { AuthorIdService } from '../auth/author-id.service';

/** Agrega el header `authorId` a las peticiones dirigidas a la API de productos. */
export const authorIdInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(environment.apiUrl)) {
    return next(req);
  }
  const { authorId } = inject(AuthorIdService);
  return next(req.clone({ setHeaders: { authorId } }));
};
