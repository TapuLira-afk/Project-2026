import { ElementRef, Renderer2 } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { EditableDirective } from './editable-directive';

describe('EditableDirective (Integration)', () => {
  let directive: EditableDirective;
  let hostElement: HTMLElement;
  let mockRenderer: {
    createElement: ReturnType<typeof vi.fn>;
    setAttribute: ReturnType<typeof vi.fn>;
    setProperty: ReturnType<typeof vi.fn>;
    addClass: ReturnType<typeof vi.fn>;
    appendChild: ReturnType<typeof vi.fn>;
    removeChild: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    hostElement = document.createElement('div');
    document.body.appendChild(hostElement);

    mockRenderer = {
      createElement: vi.fn(() => {
        const input = document.createElement('input');
        return input;
      }),
      setAttribute: vi.fn(),
      setProperty: vi.fn(),
      addClass: vi.fn(),
      appendChild: vi.fn((parent: HTMLElement, child: HTMLElement) => {
        // Simular inserción en el DOM para que parentNode esté disponible
        parent.appendChild(child);
      }),
      removeChild: vi.fn((parent: HTMLElement, child: HTMLElement) => {
        // Simular eliminación
        parent.removeChild(child);
      }),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: ElementRef, useValue: { nativeElement: hostElement } },
        { provide: Renderer2, useValue: mockRenderer },
      ],
    });

    directive = TestBed.runInInjectionContext(() => new EditableDirective());
  });

  afterEach(() => {
    document.body.removeChild(hostElement);
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('should be created', () => {
    expect(directive).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set the initial textContent from the appEditable input', () => {
      directive.appEditable = 'Initial text';
      directive.ngOnInit();
      expect(hostElement.textContent).toBe('Initial text');
    });

    it('should set empty string if appEditable is empty', () => {
      directive.appEditable = '';
      directive.ngOnInit();
      expect(hostElement.textContent).toBe('');
    });
  });

  describe('onClick', () => {
    it('should start editing when not already editing', () => {
      directive.appEditable = 'Editable';
      directive.ngOnInit();

      directive.onClick();

      expect((directive as any).isEditing).toBe(true);
      expect((directive as any).originalText).toBe('Editable');
      expect(mockRenderer.createElement).toHaveBeenCalledWith('input');
      expect(mockRenderer.setAttribute).toHaveBeenCalledWith(expect.any(HTMLInputElement), 'type', 'text');
      expect(mockRenderer.setProperty).toHaveBeenCalledWith(expect.any(HTMLInputElement), 'value', 'Editable');
      expect(mockRenderer.addClass).toHaveBeenCalledWith(expect.any(HTMLInputElement), 'editable-input');
      expect(mockRenderer.appendChild).toHaveBeenCalledWith(hostElement, expect.any(HTMLInputElement));
      // El input debe ser enfocado y seleccionado
      const input = (directive as any).inputElement;
      expect(input).toBeDefined();
      expect(document.activeElement).toBe(input);
    });

    it('should not start editing if already editing', () => {
      directive.appEditable = 'Editable';
      directive.ngOnInit();
      directive.onClick(); // empieza edición
      const firstInput = (directive as any).inputElement;
      mockRenderer.createElement.mockClear();
      directive.onClick(); // click de nuevo
      expect((directive as any).isEditing).toBe(true);
      expect(mockRenderer.createElement).not.toHaveBeenCalled();
      expect((directive as any).inputElement).toBe(firstInput);
    });
  });

  describe('onKeydown (F9: el teclado inicia la edición)', () => {
    it('should save edit when editing', () => {
      directive.appEditable = 'Original';
      directive.ngOnInit();
      directive.onClick(); // startEdit
      const input = (directive as any).inputElement;
      input.value = 'New value';

      const event = new KeyboardEvent('keydown', { key: 'Enter' });
      vi.spyOn(event, 'preventDefault');
      directive.onKeydown(event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(hostElement.textContent).toBe('New value');
      expect((directive as any).isEditing).toBe(false);
      expect((directive as any).isSaving).toBe(false);
    });

    it('should start editing when not editing and Enter is pressed', () => {
      directive.appEditable = 'Editable';
      directive.ngOnInit();
      const startSpy = vi.spyOn(directive as any, 'startEdit');

      const event = new KeyboardEvent('keydown', { key: 'Enter' });
      vi.spyOn(event, 'preventDefault');
      directive.onKeydown(event);

      expect(startSpy).toHaveBeenCalled();
      expect((directive as any).isEditing).toBe(true);
      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('should start editing when F2 is pressed and not editing', () => {
      directive.appEditable = 'Editable';
      directive.ngOnInit();

      const event = new KeyboardEvent('keydown', { key: 'F2' });
      vi.spyOn(event, 'preventDefault');
      directive.onKeydown(event);

      expect((directive as any).isEditing).toBe(true);
      expect(mockRenderer.createElement).toHaveBeenCalledWith('input');
      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('should save when F2 is pressed while editing', () => {
      directive.appEditable = 'Original';
      directive.ngOnInit();
      directive.onClick();
      const input = (directive as any).inputElement;
      input.value = 'F2 saved';

      directive.onKeydown(new KeyboardEvent('keydown', { key: 'F2' }));

      expect(hostElement.textContent).toBe('F2 saved');
      expect((directive as any).isEditing).toBe(false);
    });

    it('should ignore other keys', () => {
      directive.appEditable = 'Original';
      directive.ngOnInit();
      const startSpy = vi.spyOn(directive as any, 'startEdit');

      directive.onKeydown(new KeyboardEvent('keydown', { key: 'ArrowUp' }));

      expect(startSpy).not.toHaveBeenCalled();
      expect((directive as any).isEditing).toBe(false);
    });

    it('should save with original text if input is empty', () => {
      directive.appEditable = 'Fallback';
      directive.ngOnInit();
      directive.onClick();
      const input = (directive as any).inputElement;
      input.value = '   '; // solo espacios

      directive.onKeydown(new KeyboardEvent('keydown', { key: 'Enter' }));

      expect(hostElement.textContent).toBe('Fallback');
    });
  });

  describe('onKeydown Escape (F10: cancelar sin emitir)', () => {
    it('should revert the text, exit edit mode and not emit textChange', () => {
      directive.appEditable = 'Original';
      directive.ngOnInit();
      directive.onClick();
      const input = (directive as any).inputElement;
      input.value = 'Cambios que se descartan';
      const spyEmit = vi.spyOn(directive.textChange, 'emit');

      const event = new KeyboardEvent('keydown', { key: 'Escape' });
      vi.spyOn(event, 'preventDefault');
      directive.onKeydown(event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(hostElement.textContent).toBe('Original');
      expect((directive as any).isEditing).toBe(false);
      expect((directive as any).inputElement).toBeUndefined();
      expect(spyEmit).not.toHaveBeenCalled();
    });

    it('should remove the input from the DOM when cancelling', () => {
      directive.appEditable = 'Original';
      directive.ngOnInit();
      directive.onClick();
      const input = (directive as any).inputElement;
      expect(hostElement.contains(input)).toBe(true);

      directive.onKeydown(new KeyboardEvent('keydown', { key: 'Escape' }));

      expect(hostElement.contains(input)).toBe(false);
    });

    it('should do nothing when Escape is pressed and not editing', () => {
      directive.appEditable = 'Original';
      directive.ngOnInit();
      const spyEmit = vi.spyOn(directive.textChange, 'emit');

      expect(() => directive.onKeydown(new KeyboardEvent('keydown', { key: 'Escape' }))).not.toThrow();
      expect(spyEmit).not.toHaveBeenCalled();
      expect((directive as any).isEditing).toBe(false);
    });
  });

  describe('onBlur', () => {
    it('should save edit after a short delay when blurred from input', () => {
      vi.useFakeTimers();
      directive.appEditable = 'Original';
      directive.ngOnInit();
      directive.onClick();
      const input = (directive as any).inputElement;
      input.value = 'Blurred value';

      const event = new FocusEvent('blur');
      Object.defineProperty(event, 'target', { value: input });
      directive.onBlur(event);

      // Aún no se ha guardado
      expect((directive as any).isEditing).toBe(true);
      vi.advanceTimersByTime(10);

      expect(hostElement.textContent).toBe('Blurred value');
      expect((directive as any).isEditing).toBe(false);
    });

    it('should not save if blurred from a different element', () => {
      vi.useFakeTimers();
      directive.appEditable = 'Original';
      directive.ngOnInit();
      directive.onClick();
      const otherElement = document.createElement('input');
      const event = new FocusEvent('blur');
      Object.defineProperty(event, 'target', { value: otherElement });

      directive.onBlur(event);
      vi.advanceTimersByTime(20);

      expect((directive as any).isEditing).toBe(true);
      expect(hostElement.textContent).toBe(''); // sigue en edición
    });

    it('should not save if isSaving is true', () => {
      vi.useFakeTimers();
      directive.appEditable = 'Original';
      directive.ngOnInit();
      directive.onClick();
      (directive as any).isSaving = true;
      const input = (directive as any).inputElement;
      const event = new FocusEvent('blur');
      Object.defineProperty(event, 'target', { value: input });

      directive.onBlur(event);
      vi.advanceTimersByTime(20);

      expect((directive as any).isEditing).toBe(true); // no se guardó
    });
  });

  describe('saveEdit', () => {
    it('should not save if inputElement is undefined', () => {
      directive.appEditable = 'Original';
      directive.ngOnInit();
      const spyEmit = vi.spyOn(directive.textChange, 'emit');
      (directive as any).saveEdit();
      expect(spyEmit).not.toHaveBeenCalled();
    });

    it('should not save if isEditing is false', () => {
      directive.appEditable = 'Original';
      directive.ngOnInit();
      directive.onClick();
      (directive as any).isEditing = false;
      const spyEmit = vi.spyOn(directive.textChange, 'emit');
      (directive as any).saveEdit();
      expect(spyEmit).not.toHaveBeenCalled();
      // El input no se elimina
      expect((directive as any).inputElement).toBeDefined();
    });

    it('should not save if isSaving is true', () => {
      directive.appEditable = 'Original';
      directive.ngOnInit();
      directive.onClick();
      (directive as any).isSaving = true;
      const spyEmit = vi.spyOn(directive.textChange, 'emit');
      (directive as any).saveEdit();
      expect(spyEmit).not.toHaveBeenCalled();
    });

    it('should emit textChange only if value changed', () => {
      directive.appEditable = 'Original';
      directive.ngOnInit();
      directive.onClick();
      const input = (directive as any).inputElement;
      input.value = 'Changed';
      const spyEmit = vi.spyOn(directive.textChange, 'emit');
      (directive as any).saveEdit();
      expect(spyEmit).toHaveBeenCalledWith('Changed');
      expect(hostElement.textContent).toBe('Changed');
    });

    it('should not emit if value is same as original', () => {
      directive.appEditable = 'Same';
      directive.ngOnInit();
      directive.onClick();
      const input = (directive as any).inputElement;
      input.value = 'Same';
      const spyEmit = vi.spyOn(directive.textChange, 'emit');
      (directive as any).saveEdit();
      expect(spyEmit).not.toHaveBeenCalled();
      expect(hostElement.textContent).toBe('Same');
    });
  });

  it('should clean up input from DOM when saving', () => {
    directive.appEditable = 'Original';
    directive.ngOnInit();
    directive.onClick();
    const input = (directive as any).inputElement;
    expect(hostElement.contains(input)).toBe(true);
    input.value = 'New';
    (directive as any).saveEdit();
    expect(hostElement.contains(input)).toBe(false);
    expect(hostElement.textContent).toBe('New');
    expect((directive as any).inputElement).toBeUndefined();
  });
});