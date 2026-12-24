import { Component, DestroyRef, inject, Input, OnInit, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgbActiveModal, NgbTooltip } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-create-task',
  imports: [ReactiveFormsModule, NgbTooltip],
  templateUrl: './create-task.html',
  styleUrl: './create-task.scss',
  standalone: true,
})
export class CreateTask implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly activeModal = inject(NgbActiveModal);

  @Input() statTask = '';

  formCreateTask!: FormGroup;

  /** F12: longitud actual del título para el contador en vivo. */
  readonly titleLength = signal(0);

  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.formCreateTask = this.fb.group(
      {
        title: ['', [Validators.required, Validators.minLength(1), Validators.maxLength(20)]],
        description: [''],
        status: [{ value: this.statTask, disabled: true }],
        dueDate: ['', [this.minToday]],
      }
    );

    this.formCreateTask.get('title')!.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(value => this.titleLength.set(typeof value === 'string' ? value.length : 0));
  }

  onSubmit() {
    const taskData = this.formCreateTask.getRawValue();

    this.activeModal.close(taskData);
  }

  onDismiss() {
    this.activeModal.dismiss()
  }

  minToday(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    const today = new Date().toISOString().substring(0, 10);
    return control.value >= today ? null : { minDate: true };
  }
}
