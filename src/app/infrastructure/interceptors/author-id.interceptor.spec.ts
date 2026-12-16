import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { AuthorIdService } from '../auth/author-id.service';
import { authorIdInterceptor } from './author-id.interceptor';

describe('authorIdInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authorIdInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthorIdService, useValue: { authorId: 'author-123' } },
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controller.verify());

  it('agrega el header authorId a las peticiones de la API', () => {
    http.get(`${environment.apiUrl}/products`).subscribe();

    const req = controller.expectOne(`${environment.apiUrl}/products`);
    expect(req.request.headers.get('authorId')).toBe('author-123');
    req.flush([]);
  });

  it('no modifica peticiones a otros dominios', () => {
    http.get('https://otro-dominio.com/data').subscribe();

    const req = controller.expectOne('https://otro-dominio.com/data');
    expect(req.request.headers.has('authorId')).toBe(false);
    req.flush({});
  });
});
