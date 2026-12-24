// create-task.spec.ts
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { NgbActiveModal, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { A11yModule } from '@angular/cdk/a11y';
import { By } from '@angular/platform-browser';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { CreateTask } from './create-task';


describe('CreateTask (Integration)', () => {
  let component: CreateTask;
  let fixture: ComponentFixture<CreateTask>;
  let mockActiveModal: { close: ReturnType<typeof vi.fn>; dismiss: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    mockActiveModal = {
      close: vi.fn(),
      dismiss: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [
        CreateTask,
        ReactiveFormsModule,
        NgbTooltipModule,  // Para directivas ngbTooltip
        A11yModule,        // Para cdkTrapFocus
      ],
      // NO_ERRORS_SCHEMA se elimina para detectar errores reales en la plantilla
      providers: [
        { provide: NgbActiveModal, useValue: mockActiveModal },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateTask);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    component.statTask = 'To Do';
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should initialize form with provided statTask and disabled status control', () => {
    component.statTask = 'In Progress';
    fixture.detectChanges();

    expect(component.formCreateTask).toBeDefined();
    expect(component.formCreateTask.get('status')?.value).toBe('In Progress');
    expect(component.formCreateTask.get('status')?.disabled).toBe(true);
  });

  it('should mark title as invalid when empty', () => {
    component.statTask = 'To Do';
    fixture.detectChanges();

    const titleControl = component.formCreateTask.get('title');
    titleControl?.setValue('');
    titleControl?.markAsTouched();
    fixture.detectChanges();

    expect(titleControl?.invalid).toBe(true);
    expect(titleControl?.hasError('required')).toBe(true);
  });

  it('should mark title as invalid if longer than 20 characters', () => {
    component.statTask = 'To Do';
    fixture.detectChanges();

    const titleControl = component.formCreateTask.get('title');
    titleControl?.setValue('a'.repeat(21));
    titleControl?.markAsTouched();
    fixture.detectChanges();

    expect(titleControl?.hasError('maxlength')).toBe(true);
  });

  it('should be valid with a valid title and future due date', () => {
    component.statTask = 'To Do';
    fixture.detectChanges();

    component.formCreateTask.patchValue({
      title: 'Tarea válida',
      dueDate: '2099-12-31',
    });
    fixture.detectChanges();

    expect(component.formCreateTask.valid).toBe(true);
  });

  it('should be invalid if dueDate is in the past', () => {
    component.statTask = 'To Do';
    fixture.detectChanges();

    component.formCreateTask.patchValue({
      title: 'Tarea',
      dueDate: '2000-01-01',
    });
    fixture.detectChanges();

    const dueDateControl = component.formCreateTask.get('dueDate');
    expect(dueDateControl?.invalid).toBe(true);
    expect(dueDateControl?.hasError('minDate')).toBe(true);
  });

  it('should be valid if dueDate is today', () => {
    component.statTask = 'To Do';
    fixture.detectChanges();

    const today = new Date().toISOString().substring(0, 10);
    component.formCreateTask.patchValue({
      title: 'Tarea',
      dueDate: today,
    });
    fixture.detectChanges();

    const dueDateControl = component.formCreateTask.get('dueDate');
    expect(dueDateControl?.valid).toBe(true);
    expect(component.formCreateTask.valid).toBe(true);
  });

  it('should call activeModal.close with raw form data on valid submit', () => {
    component.statTask = 'To Do';
    fixture.detectChanges();

    component.formCreateTask.patchValue({
      title: 'Comprar pan',
      description: 'Ir a la panadería',
      dueDate: '2099-12-31',
    });
    fixture.detectChanges();

    component.onSubmit();

    expect(mockActiveModal.close).toHaveBeenCalledTimes(1);
    const rawValue = component.formCreateTask.getRawValue();
    expect(rawValue.status).toBe('To Do');
    expect(rawValue.title).toBe('Comprar pan');
    expect(rawValue.description).toBe('Ir a la panadería');
    expect(mockActiveModal.close).toHaveBeenCalledWith(rawValue);
  });

  it('should not call close if form is invalid (button disabled)', () => {
    component.statTask = 'To Do';
    fixture.detectChanges();

    component.formCreateTask.patchValue({ title: '' });
    fixture.detectChanges();

    const submitButton = fixture.debugElement.query(By.css('button[type="submit"]'));
    expect(submitButton.nativeElement.disabled).toBe(true);
    // No se llama onSubmit, por lo tanto no debe llamarse close
    expect(mockActiveModal.close).not.toHaveBeenCalled();
  });

  it('should call activeModal.dismiss on onDismiss', () => {
    component.statTask = 'To Do';
    fixture.detectChanges();

    component.onDismiss();
    expect(mockActiveModal.dismiss).toHaveBeenCalledTimes(1);
  });

  it('should call onDismiss when close button clicked', () => {
    component.statTask = 'To Do';
    fixture.detectChanges();

    const dismissSpy = vi.spyOn(component, 'onDismiss');
    const closeBtn = fixture.debugElement.query(By.css('button[aria-label="Cerrar modal"]'));
    closeBtn.triggerEventHandler('click', null);

    expect(dismissSpy).toHaveBeenCalledTimes(1);
  });

  it('should render error message when title is required and touched', () => {
    component.statTask = 'To Do';
    fixture.detectChanges();

    const titleControl = component.formCreateTask.get('title');
    titleControl?.setValue('');
    titleControl?.markAsTouched();
    fixture.detectChanges();

    const errorElement = fixture.debugElement.query(By.css('#titleError'));
    expect(errorElement).toBeTruthy();
    expect(errorElement.nativeElement.textContent).toContain('El título es obligatorio');
  });

  it('should render maxlength error message when title is too long', () => {
    component.statTask = 'To Do';
    fixture.detectChanges();

    const titleControl = component.formCreateTask.get('title');
    titleControl?.setValue('a'.repeat(21));
    titleControl?.markAsTouched();
    fixture.detectChanges();

    const errorElement = fixture.debugElement.query(By.css('#titleError'));
    expect(errorElement).toBeTruthy();
    expect(errorElement.nativeElement.textContent).toContain('El título no puede superar 20 caracteres');
  });

  it('should render minDate error message when dueDate is in the past', () => {
    component.statTask = 'To Do';
    fixture.detectChanges();

    component.formCreateTask.patchValue({
      title: 'Tarea',
      dueDate: '2000-01-01',
    });
    component.formCreateTask.get('dueDate')?.markAsTouched();
    fixture.detectChanges();

    const body = fixture.nativeElement.textContent;
    expect(body).toContain('La fecha no puede ser anterior a hoy.');
  });

  it('should wire the minDate error like the title error (F13)', () => {
    component.statTask = 'To Do';
    fixture.detectChanges();

    const dueDateControl = component.formCreateTask.get('dueDate');
    dueDateControl?.setValue('2000-01-01');
    dueDateControl?.markAsTouched();
    fixture.detectChanges();

    // El input refleja el estado inválido y describe ayuda + error
    const input = fixture.debugElement.query(By.css('#dueDate'));
    expect(input.nativeElement.getAttribute('aria-invalid')).toBe('true');
    expect(input.nativeElement.classList.contains('is-invalid')).toBe(true);
    const describedBy = input.nativeElement.getAttribute('aria-describedby') ?? '';
    expect(describedBy).toContain('dateHelp');
    expect(describedBy).toContain('dateError');

    // La referencia de ayuda existe (no queda colgando)
    const help = fixture.debugElement.query(By.css('#dateHelp'));
    expect(help).toBeTruthy();

    // El error sigue el patrón del título: role="alert" + invalid-feedback d-block + id
    const error = fixture.debugElement.query(By.css('#dateError'));
    expect(error).toBeTruthy();
    expect(error.nativeElement.getAttribute('role')).toBe('alert');
    expect(error.nativeElement.classList.contains('invalid-feedback')).toBe(true);
    expect(error.nativeElement.classList.contains('d-block')).toBe(true);
    expect(error.nativeElement.textContent).toContain('La fecha no puede ser anterior a hoy');
  });

  // ─────────────── F12: hints visibles ───────────────
  describe('F12 hints visibles', () => {
    beforeEach(() => {
      component.statTask = 'To Do';
      fixture.detectChanges();
    });

    it('muestra el límite del título como pista visible (no visually-hidden)', () => {
      const help = fixture.debugElement.query(By.css('#titleHelp'));
      expect(help).toBeTruthy();
      expect(help.nativeElement.classList.contains('visually-hidden')).toBe(false);
      expect(help.nativeElement.textContent).toContain('máximo 20');
    });

    it('mantiene la frase completa como refuerzo oculto para lectores de pantalla', () => {
      const help = fixture.debugElement.query(By.css('#titleHelp'));
      const sr = help.nativeElement.querySelector('.visually-hidden');
      expect(sr).toBeTruthy();
      expect(sr.textContent).toContain('al menos 1 carácter');
    });

    it('renderiza un contador de caracteres en vivo que se actualiza al escribir', () => {
      const counter = fixture.debugElement.query(By.css('#titleCounter'));
      expect(counter).toBeTruthy();
      expect(counter.nativeElement.getAttribute('aria-live')).toBe('polite');
      expect(counter.nativeElement.textContent.trim()).toBe('0/20');

      component.formCreateTask.get('title')?.setValue('Comprar');
      fixture.detectChanges();
      expect(counter.nativeElement.textContent.trim()).toBe('7/20');
    });

    it('marca el contador en estado de peligro al acercarse al límite', () => {
      component.formCreateTask.get('title')?.setValue('a'.repeat(19));
      fixture.detectChanges();
      const counter = fixture.debugElement.query(By.css('#titleCounter'));
      expect(counter.nativeElement.className).toContain('title-counter--danger');
    });

    it('muestra la restricción de fecha como pista visible', () => {
      const help = fixture.debugElement.query(By.css('#dateHelp'));
      expect(help).toBeTruthy();
      expect(help.nativeElement.classList.contains('visually-hidden')).toBe(false);
      expect(help.nativeElement.textContent).toContain('anterior a hoy');
    });
  });

  // Prueba unitaria del validador minToday
  describe('minToday validator', () => {
    it('should return null if control has no value', () => {
      const control = { value: '' } as AbstractControl;
      const result = component.minToday(control);
      expect(result).toBeNull();
    });

    it('should return null if date is today', () => {
      const today = new Date().toISOString().substring(0, 10);
      const control = { value: today } as AbstractControl;
      const result = component.minToday(control);
      expect(result).toBeNull();
    });

    it('should return null if date is in the future', () => {
      const control = { value: '2099-12-31' } as AbstractControl;
      const result = component.minToday(control);
      expect(result).toBeNull();
    });

    it('should return minDate error if date is in the past', () => {
      const control = { value: '2000-01-01' } as AbstractControl;
      const result = component.minToday(control) as ValidationErrors;
      expect(result).toEqual({ minDate: true });
    });
  });

  // ─── F19: único h1 por documento; el modal se rotula con aria-labelledby ───
  describe('rotulado accesible del modal (F19)', () => {
    beforeEach(() => {
      component.statTask = 'To Do';
      fixture.detectChanges();
    });

    it('el título del modal no es un h1 que compita con el h1 del tablero', () => {
      const title = fixture.nativeElement.querySelector('.modal-title');
      expect(title).not.toBeNull();
      expect(title.tagName).not.toBe('H1');
    });

    it('el dialog referencia su título vía aria-labelledby', () => {
      const dialog = fixture.nativeElement.querySelector('[role="dialog"]');
      const labelledBy = dialog.getAttribute('aria-labelledby');
      expect(labelledBy).toBeTruthy();

      const title = fixture.nativeElement.querySelector('#' + labelledBy);
      expect(title).not.toBeNull();
      expect(title.textContent).toContain('Crear nueva tarea');
    });
  });
});