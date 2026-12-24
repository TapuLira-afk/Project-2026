import {
  Directive,
  ElementRef,
  Renderer2,
  HostListener,
  Input,
  Output,
  EventEmitter,
  OnInit,
  inject
} from '@angular/core';

@Directive({
  selector: '[appEditable]',
  standalone: true
})
export class EditableDirective implements OnInit {
  @Input() appEditable: string = '';
  /**
   * F5: límite de caracteres opcional (el título usa 20, igual que el modal
   * de creación y el backend). Sin definir = sin límite (p. ej. descripción).
   */
  @Input() maxLength?: number;
  @Output() textChange = new EventEmitter<string>();

  private inputElement?: HTMLInputElement;
  private errorElement?: HTMLElement;
  private isEditing: boolean = false;
  private originalText: string = '';
  private isSaving: boolean = false;
  /**
   * F15: desuscripción del listener de blur registrado directamente sobre
   * el input (blur no burbuja, así que el host nunca lo recibe).
   */
  private unlistenBlur?: () => void;

  private readonly el = inject(ElementRef);
  private readonly renderer = inject(Renderer2);

  ngOnInit() {
    // Usar textContent en lugar de innerHTML
    this.el.nativeElement.textContent = this.appEditable;
  }

  @HostListener('click')
  onClick() {
    if (this.isEditing) return;
    this.startEdit();
  }

  /**
   * Teclado unificado (accesibilidad):
   * - Enter / F2: guarda si se está editando; inicia la edición si no.
   * - Escape: cancela la edición restaurando el texto original sin emitir
   *   textChange.
   * - Resto de teclas: se ignoran.
   */
  @HostListener('keydown', ['$event'])
  onKeydown(event: KeyboardEvent) {
    const key = event.key;

    if (key === 'Enter' || key === 'F2') {
      event.preventDefault();
      if (this.isEditing) {
        this.saveEdit();
      } else {
        this.startEdit();
      }
      return;
    }

    if (key === 'Escape') {
      if (!this.isEditing) return;
      event.preventDefault();
      this.cancelEdit();
    }
  }

  /**
   * F15: se invoca desde el listener registrado directamente sobre el input
   * en startEdit() (Renderer2.listen). blur no burbuja, así que un
   * @HostListener en el host nunca recibiría el evento del input.
   */
  onBlur(event: FocusEvent) {
    if (this.isEditing && event.target === this.inputElement) {
      setTimeout(() => {
        if (this.isEditing && !this.isSaving) {
          this.saveEdit();
        }
      }, 10);
    }
  }

  private startEdit() {
    // F15: limpiar cualquier aviso previo ANTES de capturar el texto
    // original; si no, el mensaje del error quedaría dentro de
    // originalText al reconstruir el textContent.
    this.hideInlineError();

    this.isEditing = true;
    this.originalText = this.el.nativeElement.textContent.trim();

    // Crear el input
    this.inputElement = this.renderer.createElement('input');
    this.renderer.setAttribute(this.inputElement, 'type', 'text');
    this.renderer.setProperty(this.inputElement, 'value', this.originalText);
    this.renderer.addClass(this.inputElement, 'editable-input');
    // F5: bloquear valores largos desde el propio input (coherente con el modal)
    if (this.hasMaxLength()) {
      this.renderer.setAttribute(this.inputElement, 'maxlength', String(this.maxLength));
    }

    // Limpiar el contenido host usando textContent (no innerHTML)
    this.el.nativeElement.textContent = '';
    // Añadir el input
    this.renderer.appendChild(this.el.nativeElement, this.inputElement);

    // F15: el commit por blur debe funcionar en un navegador real. blur no
    // burbuja, así que el listener se registra directamente sobre el input
    // con Renderer2.listen (un listener directo siempre recibe el evento).
    this.unlistenBlur = this.renderer.listen(
      this.inputElement,
      'blur',
      (event: Event) => this.onBlur(event as FocusEvent)
    );

    this.inputElement?.focus();
    this.inputElement?.select();
  }

  /**
   * Cancela la edición: restaura el texto original y elimina el input del
   * DOM sin emitir textChange (F10: cancelar sin guardar).
   */
  private cancelEdit() {
    if (!this.inputElement || !this.isEditing) return;

    this.unlistenBlur?.();
    this.unlistenBlur = undefined;
    if (this.inputElement.parentNode) {
      this.renderer.removeChild(this.el.nativeElement, this.inputElement);
    }

    this.hideInlineError();
    this.el.nativeElement.textContent = this.originalText;
    this.inputElement = undefined;
    this.isEditing = false;
  }

  private saveEdit() {
    if (!this.inputElement || !this.isEditing || this.isSaving) return;

    const newValue = this.inputElement.value.trim();

    // F15: un valor vacío o solo espacios se rechaza con un aviso inline
    // visible y recupera el texto original; antes la reversión era
    // silenciosa y el usuario no sabía qué había pasado.
    if (!newValue) {
      this.rejectEmptyEdit();
      return;
    }

    // F5: rechazar valores que superen maxLength sin guardarlos (el modal
    // también los rechaza); se muestra un error inline coherente con él.
    if (this.hasMaxLength() && newValue.length > (this.maxLength as number)) {
      this.showMaxLengthError();
      this.inputElement.focus();
      return;
    }

    this.isSaving = true;
    this.hideInlineError();

    this.unlistenBlur?.();
    this.unlistenBlur = undefined;
    // Eliminar el input del DOM (opcional, pero más limpio)
    if (this.inputElement.parentNode) {
      this.renderer.removeChild(this.el.nativeElement, this.inputElement);
    }

    // Restaurar texto usando textContent
    this.el.nativeElement.textContent = newValue;

    this.inputElement = undefined;
    this.isEditing = false;
    this.isSaving = false;

    if (newValue !== this.originalText) {
      this.textChange.emit(newValue);
    }
  }

  /**
   * F15: revierte la edición sin emitir textChange y muestra un aviso
   * inline visible (role=alert). El textContent del host se restaura ANTES
   * de añadir el aviso: el setter de textContent elimina los hijos.
   */
  private rejectEmptyEdit() {
    this.unlistenBlur?.();
    this.unlistenBlur = undefined;
    if (this.inputElement?.parentNode) {
      this.renderer.removeChild(this.el.nativeElement, this.inputElement);
    }

    this.hideInlineError();
    this.el.nativeElement.textContent = this.originalText;
    this.inputElement = undefined;
    this.isEditing = false;

    this.showInlineError('El texto no puede quedar vacío.');
  }

  private hasMaxLength(): boolean {
    return typeof this.maxLength === 'number' && this.maxLength > 0;
  }

  /**
   * F5/F15: error inline (role=alert) reutilizable, con el mismo estilo que
   * muestra el modal de creación. El mensaje se pasa por parámetro para
   * cubrir los dos casos (título demasiado largo / texto vacío).
   */
  private showInlineError(message: string) {
    let error = this.errorElement;
    if (!error) {
      error = this.renderer.createElement('span') as HTMLElement;
      this.renderer.addClass(error, 'editable-error');
      this.renderer.setAttribute(error, 'role', 'alert');
      this.errorElement = error;
    }
    error.textContent = message;
    this.renderer.appendChild(this.el.nativeElement, error);
  }

  private showMaxLengthError() {
    this.showInlineError(
      `El título no puede superar ${this.maxLength} caracteres.`
    );
  }

  private hideInlineError() {
    if (!this.errorElement) return;
    if (this.errorElement.parentNode) {
      this.renderer.removeChild(this.el.nativeElement, this.errorElement);
    }
    this.errorElement = undefined;
  }
}