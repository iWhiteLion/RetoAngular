import { Injectable } from '@angular/core';

const STORAGE_KEY = 'authorId';

/**
 * Provee el identificador del oficial de cuenta (`authorId`).
 * Se genera una sola vez y se persiste para que todas las peticiones usen el mismo valor.
 */
@Injectable({ providedIn: 'root' })
export class AuthorIdService {
  private cachedId: string | null = null;

  get authorId(): string {
    this.cachedId ??= this.readOrCreate();
    return this.cachedId;
  }

  private readOrCreate(): string {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return stored;
    }
    const generated = crypto.randomUUID();
    localStorage.setItem(STORAGE_KEY, generated);
    return generated;
  }
}
