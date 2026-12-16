import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  input,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl } from '@angular/forms';
import { getValidationMessage } from '../validation-messages';

/**
 * Envoltorio de un campo: etiqueta, contenido proyectado y mensaje de error.
 * Se suscribe a los eventos del control para refrescarse (compatible con zoneless/OnPush).
 */
@Component({
  selector: 'app-form-field',
  template: `
    <label class="form-field__label" [attr.for]="fieldId()">{{ label() }}@if (required()) {<span class="form-field__required" aria-hidden="true"> *</span>}</label>
    <ng-content />
    @if (control().pending) {
      <small class="form-field__hint">Verificando…</small>
    } @else if (errorMessage) {
      <small class="form-field__error" [id]="fieldId() + '-error'" role="alert">{{ errorMessage }}</small>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .form-field__label {
      font-weight: 600;
      color: #002147;
    }
    .form-field__required {
      color: red;
    }
    .form-field__hint {
      color: var(--color-text-muted);
      font-size: 0.75rem;
    }
    .form-field__error {
      color: red;
      font-size: 1em;
      font-family: Arial, sans-serif;
    }
  `,
  host: { '[class.form-field--invalid]': 'errorMessage !== null' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormFieldComponent implements OnInit {
  readonly label = input.required<string>();
  readonly fieldId = input.required<string>();
  readonly control = input.required<AbstractControl>();
  /** Muestra el asterisco rojo de campo obligatorio. */
  readonly required = input(false);

  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.control()
      .events.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.cdr.markForCheck());
  }

  protected get errorMessage(): string | null {
    const control = this.control();
    const shouldShow = control.invalid && (control.touched || control.dirty);
    return shouldShow ? getValidationMessage(control.errors) : null;
  }
}
