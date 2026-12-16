import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

interface MenuPosition {
  top: number;
  right: number;
}

/**
 * Menú contextual (dropdown) por producto según el diseño D3.
 * Usa posición fija para no quedar recortado por el scroll horizontal de la tabla.
 */
@Component({
  selector: 'app-product-actions-menu',
  templateUrl: './product-actions-menu.component.html',
  styleUrl: './product-actions-menu.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'close()',
    '(window:resize)': 'close()',
    '(window:scroll)': 'close()',
  },
})
export class ProductActionsMenuComponent {
  readonly productName = input.required<string>();
  readonly edit = output<void>();
  readonly delete = output<void>();

  protected readonly position = signal<MenuPosition | null>(null);
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected toggle(): void {
    if (this.position()) {
      this.close();
      return;
    }
    const rect = this.trigger().nativeElement.getBoundingClientRect();
    this.position.set({ top: rect.bottom + 4, right: window.innerWidth - rect.right });
  }

  protected select(action: 'edit' | 'delete'): void {
    this.close();
    if (action === 'edit') {
      this.edit.emit();
    } else {
      this.delete.emit();
    }
  }

  close(): void {
    this.position.set(null);
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.close();
    }
  }
}
