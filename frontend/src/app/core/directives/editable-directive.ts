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
  @Output() textChange = new EventEmitter<string>();

  private inputElement?: HTMLInputElement;
  private isEditing: boolean = false;
  private originalText: string = '';
  private isSaving: boolean = false;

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

  @HostListener('blur', ['$event'])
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
    this.isEditing = true;
    this.originalText = this.el.nativeElement.textContent.trim();

    // Crear el input
    this.inputElement = this.renderer.createElement('input');
    this.renderer.setAttribute(this.inputElement, 'type', 'text');
    this.renderer.setProperty(this.inputElement, 'value', this.originalText);
    this.renderer.addClass(this.inputElement, 'editable-input');

    // Limpiar el contenido host usando textContent (no innerHTML)
    this.el.nativeElement.textContent = '';
    // Añadir el input
    this.renderer.appendChild(this.el.nativeElement, this.inputElement);

    this.inputElement?.focus();
    this.inputElement?.select();
  }

  /**
   * Cancela la edición: restaura el texto original y elimina el input del
   * DOM sin emitir textChange (F10: cancelar sin guardar).
   */
  private cancelEdit() {
    if (!this.inputElement || !this.isEditing) return;

    if (this.inputElement.parentNode) {
      this.renderer.removeChild(this.el.nativeElement, this.inputElement);
    }

    this.el.nativeElement.textContent = this.originalText;
    this.inputElement = undefined;
    this.isEditing = false;
  }

  private saveEdit() {
    if (!this.inputElement || !this.isEditing || this.isSaving) return;

    this.isSaving = true;

    const newValue = this.inputElement.value.trim();
    const finalValue = newValue || this.originalText;

    // Eliminar el input del DOM (opcional, pero más limpio)
    if (this.inputElement.parentNode) {
      this.renderer.removeChild(this.el.nativeElement, this.inputElement);
    }

    // Restaurar texto usando textContent
    this.el.nativeElement.textContent = finalValue;

    this.inputElement = undefined;
    this.isEditing = false;
    this.isSaving = false;

    if (finalValue !== this.originalText) {
      this.textChange.emit(finalValue);
    }
  }
}