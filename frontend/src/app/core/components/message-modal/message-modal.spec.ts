import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MessageModal } from './message-modal';
import { By } from '@angular/platform-browser';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

describe('MessageModal (Integration)', () => {
  let component: MessageModal;
  let fixture: ComponentFixture<MessageModal>;
  let mockActiveModal: { close: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    mockActiveModal = {
      close: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [MessageModal],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        { provide: NgbActiveModal, useValue: mockActiveModal },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MessageModal);
    component = fixture.componentInstance;
    // No llamamos a fixture.detectChanges() aquí
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should have default inputs', () => {
    fixture.detectChanges();
    expect(component.textDescription).toBe('default');
    expect(component.textTittle).toBe('default');
    expect(component.iconClass).toBe('bi bi-exclamation-triangle');
  });

  it('should call close(true) on onConfirm', () => {
    fixture.detectChanges();
    component.onConfirm();
    expect(mockActiveModal.close).toHaveBeenCalledTimes(1);
    expect(mockActiveModal.close).toHaveBeenCalledWith(true);
  });

  it('should call close(false) on onCancel', () => {
    fixture.detectChanges();
    component.onCancel();
    expect(mockActiveModal.close).toHaveBeenCalledTimes(1);
    expect(mockActiveModal.close).toHaveBeenCalledWith(false);
  });

  it('should render title and description from inputs', () => {
    component.textTittle = 'Confirmación';
    component.textDescription = '¿Estás seguro?';
    fixture.detectChanges();

    const title = fixture.debugElement.query(By.css('#confirmModalTitle'));
    const desc = fixture.debugElement.query(By.css('#confirmModalDesc'));

    expect(title.nativeElement.textContent).toBe('Confirmación');
    expect(desc.nativeElement.textContent).toBe('¿Estás seguro?');
  });

  it('should render icon with provided class', () => {
    component.iconClass = 'bi bi-check';
    fixture.detectChanges();

    const icon = fixture.debugElement.query(By.css('i'));
    expect(icon.nativeElement.className).toContain('bi bi-check');
  });

  it('should call onConfirm when confirm button is clicked', () => {
    fixture.detectChanges();
    const confirmSpy = vi.spyOn(component, 'onConfirm');
    const confirmBtn = fixture.debugElement.query(By.css('button[aria-label="Confirmar acción"]'));
    confirmBtn.triggerEventHandler('click', null);

    expect(confirmSpy).toHaveBeenCalledTimes(1);
  });

  it('should call onCancel when cancel button is clicked', () => {
    fixture.detectChanges();
    const cancelSpy = vi.spyOn(component, 'onCancel');
    const cancelBtn = fixture.debugElement.query(By.css('button[aria-label="Cancelar acción"]'));
    cancelBtn.triggerEventHandler('click', null);

    expect(cancelSpy).toHaveBeenCalledTimes(1);
  });

  it('should call onCancel when close button is clicked', () => {
    fixture.detectChanges();
    const cancelSpy = vi.spyOn(component, 'onCancel');
    const closeBtn = fixture.debugElement.query(By.css('button[aria-label="Cerrar modal de confirmación"]'));
    closeBtn.triggerEventHandler('click', null);

    expect(cancelSpy).toHaveBeenCalledTimes(1);
  });

  it('should style the confirm button as danger (F5)', () => {
    fixture.detectChanges();
    const confirmBtn = fixture.debugElement.query(By.css('button[aria-label="Confirmar acción"]'));
    expect(confirmBtn.nativeElement.classList).toContain('btn-danger');
    expect(confirmBtn.nativeElement.classList).not.toContain('btn-primary');
  });
});