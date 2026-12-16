import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { VerifyProductIdUseCase } from '../../../../application/use-cases/verify-product-id.use-case';
import { Product } from '../../../../domain/models/product.model';
import { PRODUCT_CONSTRAINTS, revisionDateFor } from '../../../../domain/rules/product.rules';
import { isValidIsoDate } from '../../../../domain/utils/date.utils';
import { FormFieldComponent } from '../../../shared/forms/form-field/form-field.component';
import {
  idAvailableValidator,
  minTodayValidator,
  oneYearAfterValidator,
} from '../../validators/product.validators';

/** Longitudes tomadas de las reglas del dominio. */
function lengthValidators(field: keyof typeof PRODUCT_CONSTRAINTS) {
  const { minLength, maxLength } = PRODUCT_CONSTRAINTS[field];
  return [Validators.minLength(minLength), Validators.maxLength(maxLength)];
}

/** Formulario de producto reutilizado para crear (F4) y editar (F5). */
@Component({
  selector: 'app-product-form',
  imports: [ReactiveFormsModule, FormFieldComponent],
  templateUrl: './product-form.component.html',
  styleUrl: './product-form.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductFormComponent implements OnInit {
  /** Producto a editar. Si es `null`, el formulario está en modo creación. */
  readonly product = input<Product | null>(null);
  readonly saving = input(false);
  readonly save = output<Product>();

  private readonly verifyProductId = inject(VerifyProductIdUseCase);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly isEdit = computed(() => this.product() !== null);
  /** Se activa al intentar enviar; muestra el aviso general si hay campos inválidos. */
  protected readonly submitted = signal(false);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    id: [
      '',
      [Validators.required, ...lengthValidators('id')],
      [idAvailableValidator((id) => this.verifyProductId.execute(id))],
    ],
    name: ['', [Validators.required, ...lengthValidators('name')]],
    description: ['', [Validators.required, ...lengthValidators('description')]],
    logo: ['', [Validators.required]],
    date_release: ['', [Validators.required, minTodayValidator()]],
    date_revision: ['', [Validators.required, oneYearAfterValidator('date_release')]],
  });

  ngOnInit(): void {
    this.resetToInitialValues();
    this.form.controls.date_release.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((release) => this.syncRevisionDate(release));
  }

  protected onSubmit(): void {
    this.submitted.set(true);
    if (this.form.invalid || this.form.pending) {
      this.form.markAllAsTouched();
      return;
    }
    this.save.emit(this.form.getRawValue());
  }

  protected onReset(): void {
    this.submitted.set(false);
    this.resetToInitialValues();
  }

  private resetToInitialValues(): void {
    const product = this.product();
    if (product) {
      this.form.controls.id.disable();
    }
    this.form.reset(product ?? undefined);
  }

  /** La fecha de revisión se calcula automáticamente: un año después de la liberación. */
  private syncRevisionDate(release: string): void {
    const revision = release && isValidIsoDate(release) ? revisionDateFor(release) : '';
    this.form.controls.date_revision.setValue(revision);
  }
}
