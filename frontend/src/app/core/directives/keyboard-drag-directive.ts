import { Directive, ElementRef, HostListener, inject } from '@angular/core';
import { CdkDrag, CdkDropList } from '@angular/cdk/drag-drop';

@Directive({
  selector: '[cdkDrag][keyboardDrag]',
  standalone: true,
})
export class KeyboardDragDirective {
  private readonly drag = inject(CdkDrag);
  private readonly dropList = inject(CdkDropList, { optional: true });
  private readonly element = inject(ElementRef).nativeElement as HTMLElement;

  private isDragging = false;
  private originalIndex = -1;

  @HostListener('keydown', ['$event'])
  onKeydown(event: KeyboardEvent) {
    const key = event.key;

    if (key === ' ' || key === 'Space') {
      event.preventDefault();
      if (!this.isDragging) {
        this.startDrag();
      } else {
        this.dropItem();
      }
      return;
    }

    if (this.isDragging) {
      const dropContainer = this.dropList?.element.nativeElement as HTMLElement;
      if (!dropContainer) return;

      // Escape para cancelar (movido antes del switch)
      if (key === 'Escape') {
        event.preventDefault();
        this.cancelDrag();
        return;
      }

      const items = Array.from(dropContainer.querySelectorAll('.cdk-drag')) as HTMLElement[];
      const currentIndex = items.indexOf(this.element);
      let newIndex: number;

      switch (key) {
        case 'ArrowUp':
        case 'ArrowLeft':
          event.preventDefault();
          newIndex = Math.max(0, currentIndex - 1);
          break;
        case 'ArrowDown':
        case 'ArrowRight':
          event.preventDefault();
          newIndex = Math.min(items.length - 1, currentIndex + 1);
          break;
        default:
          return;
      }

      if (newIndex !== currentIndex) {
        this.moveItem(currentIndex, newIndex);
      }
    }
  }

  private startDrag() {
    this.isDragging = true;
    this.originalIndex = this.getCurrentIndex();
    this.element.classList.add('dragging');
    this.announce('Arrastrando elemento, usa flechas para mover y Espacio para soltar');
  }

  private dropItem() {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.element.classList.remove('dragging');
    this.announce('Elemento soltado en nueva posición');
  }

  private cancelDrag() {
    if (!this.isDragging) return;
    const currentIndex = this.getCurrentIndex();
    if (currentIndex !== this.originalIndex) {
      this.moveItem(currentIndex, this.originalIndex);
    }
    this.isDragging = false;
    this.element.classList.remove('dragging');
    this.announce('Movimiento cancelado');
  }

  private moveItem(from: number, to: number) {
    const dropContainer = this.dropList?.element.nativeElement as HTMLElement;
    if (!dropContainer) return;
    const items = Array.from(dropContainer.querySelectorAll('.cdk-drag')) as HTMLElement[];
    if (from < 0 || to < 0 || from >= items.length || to >= items.length) return;

    const parent = dropContainer;
    const [removed] = items.splice(from, 1);
    items.splice(to, 0, removed);
    parent.innerHTML = '';
    items.forEach(item => parent.appendChild(item));

    parent.dispatchEvent(new CustomEvent('itemsReordered', {
      detail: { from, to }
    }));
  }

  private getCurrentIndex(): number {
    const dropContainer = this.dropList?.element.nativeElement as HTMLElement;
    if (!dropContainer) return -1;
    const items = Array.from(dropContainer.querySelectorAll('.cdk-drag')) as HTMLElement[];
    return items.indexOf(this.element);
  }

  private announce(message: string) {
    let announcer = document.querySelector('[aria-live="polite"]') as HTMLElement;
    if (!announcer) {
      announcer = document.createElement('div');
      announcer.setAttribute('aria-live', 'polite');
      announcer.setAttribute('aria-atomic', 'true');
      announcer.style.position = 'absolute';
      announcer.style.width = '1px';
      announcer.style.height = '1px';
      announcer.style.overflow = 'hidden';
      document.body.appendChild(announcer);
    }
    announcer.textContent = message;
  }
}