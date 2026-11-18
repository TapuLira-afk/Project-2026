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

  @HostListener('keydown.enter', ['$event'])
  onEnter(event: Event) {
    if (this.isEditing) {
      event.preventDefault();
      this.saveEdit();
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