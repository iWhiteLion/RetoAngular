import { TestBed } from '@angular/core/testing';
import { AuthorIdService } from './author-id.service';

describe('AuthorIdService', () => {
  beforeEach(() => localStorage.clear());

  it('genera un id, lo persiste y lo reutiliza', () => {
    const service = TestBed.inject(AuthorIdService);

    const first = service.authorId;

    expect(first).toMatch(/^[0-9a-f-]{36}$/);
    expect(localStorage.getItem('authorId')).toBe(first);
    expect(service.authorId).toBe(first);
  });

  it('usa el id ya guardado en localStorage', () => {
    localStorage.setItem('authorId', 'existing-id');

    expect(TestBed.inject(AuthorIdService).authorId).toBe('existing-id');
  });
});
