import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

/** Muestra el logo del producto; si no carga, muestra sus iniciales (como en el diseño D1). */
@Component({
  selector: 'app-product-avatar',
  template: `
    @if (logo() && !failed()) {
      <img class="avatar" [src]="logo()" [alt]="'Logo de ' + name()" loading="lazy" (error)="failed.set(true)" />
    } @else {
      <span class="avatar avatar--initials" [attr.aria-label]="'Logo de ' + name()">{{ initials() }}</span>
    }
  `,
  styles: `
    .avatar {
      display: block;
      width: 50px;
      max-height: 40px;
      border-radius: 4px;
      object-fit: contain;
    }
    .avatar--initials {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 40px;
      background-color: #f0f4f8;
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--color-text-muted);
      text-transform: uppercase;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductAvatarComponent {
  readonly logo = input.required<string>();
  readonly name = input.required<string>();

  protected readonly failed = signal(false);
  protected readonly initials = computed(() =>
    this.name()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join(''),
  );
}
