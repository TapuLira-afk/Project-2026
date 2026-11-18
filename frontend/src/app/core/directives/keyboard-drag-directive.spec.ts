import { TestBed } from '@angular/core/testing';
import { KeyboardDragDirective } from './keyboard-drag-directive';
import { ElementRef } from '@angular/core';
import { CdkDrag, CdkDropList } from '@angular/cdk/drag-drop';

describe('KeyboardDragDirective (Integration)', () => {
  let container: HTMLDivElement;
  let items: HTMLDivElement[];
  let directive: KeyboardDragDirective;

  function createItem(id: string): HTMLDivElement {
    const item = document.createElement('div');
    item.classList.add('cdk-drag');
    item.id = id;
    container.appendChild(item);
    return item;
  }

  function setupDirective(withDropList: boolean = true) {
    container = document.createElement('div');
    document.body.appendChild(container);

    items = [
      createItem('item-1'),
      createItem('item-2'),
      createItem('item-3'),
    ];

    const element = items[0]; // Elemento que recibe la directiva
    const mockElementRef = { nativeElement: element } as ElementRef;
    const mockCdkDrag = {} as CdkDrag;

    let mockDropList: CdkDropList | null = null;
    if (withDropList) {
      mockDropList = {
        element: { nativeElement: container },
      } as unknown as CdkDropList;
    }

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        { provide: ElementRef, useValue: mockElementRef },
        { provide: CdkDrag, useValue: mockCdkDrag },
        { provide: CdkDropList, useValue: mockDropList },
      ],
    });

    directive = TestBed.runInInjectionContext(() => new KeyboardDragDirective());
  }

  function pressKey(key: string) {
    const event = new KeyboardEvent('keydown', { key });
    directive.onKeydown(event);
  }

  function getCurrentDOMOrder(): string[] {
    return Array.from(container.querySelectorAll('.cdk-drag')).map((el) => el.id);
  }

  function getAnnouncer(): HTMLElement | null {
    return document.querySelector('[aria-live="polite"]');
  }

  afterEach(() => {
    document.body.innerHTML = ''; // Limpiar DOM
    vi.restoreAllMocks();
  });

  it('should be created', () => {
    setupDirective();
    expect(directive).toBeTruthy();
  });

  describe('edge cases for full coverage', () => {
    beforeEach(() => setupDirective(true));

    it('should ignore non-space keys when not dragging', () => {
      const keyEvent = new KeyboardEvent('keydown', { key: 'a' });
      directive.onKeydown(keyEvent);
      expect((directive as any).isDragging).toBe(false);
      expect(items[0].classList.contains('dragging')).toBe(false);
    });

    it('should ignore unhandled keys while dragging (default case)', () => {
      pressKey(' '); // start dragging
      pressKey('a'); // tecla no manejada
      expect(getCurrentDOMOrder()).toEqual(['item-1', 'item-2', 'item-3']);
      expect(items[0].classList.contains('dragging')).toBe(true);
    });

    it('should handle dropItem when not dragging (defensive)', () => {
      (directive as any).isDragging = false;
      (directive as any).dropItem();
      expect(items[0].classList.contains('dragging')).toBe(false);
    });

    it('should handle cancelDrag when not dragging (defensive)', () => {
      (directive as any).isDragging = false;
      (directive as any).cancelDrag();
      expect(items[0].classList.contains('dragging')).toBe(false);
    });

    it('should handle moveItem with invalid indices', () => {
      (directive as any).moveItem(-1, 1);
      (directive as any).moveItem(0, 99);
      expect(getCurrentDOMOrder()).toEqual(['item-1', 'item-2', 'item-3']);
    });
  });

  describe('without dropList', () => {
    beforeEach(() => setupDirective(false));

    it('should handle moveItem when dropList is null', () => {
      (directive as any).moveItem(0, 1);
      expect(getCurrentDOMOrder()).toEqual(['item-1', 'item-2', 'item-3']);
    });
  });

  describe('with dropList', () => {
    beforeEach(() => setupDirective(true));

    it('should start dragging on Space and add class dragging', () => {
      pressKey(' ');
      expect(items[0].classList.contains('dragging')).toBe(true);
      expect((directive as any).isDragging).toBe(true);
      expect((directive as any).originalIndex).toBe(0);
    });

    it('should announce start message', () => {
      pressKey(' ');
      const announcer = getAnnouncer();
      expect(announcer).not.toBeNull();
      expect(announcer!.textContent).toContain('Arrastrando elemento');
    });

    it('should move down with ArrowDown and dispatch itemsReordered event', () => {
      pressKey(' '); // start
      const spy = vi.fn();
      container.addEventListener('itemsReordered', spy);
      pressKey('ArrowDown');
      expect(getCurrentDOMOrder()).toEqual(['item-2', 'item-1', 'item-3']);
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({
        detail: { from: 0, to: 1 },
      }));
    });

    it('should move up with ArrowUp and dispatch event', () => {
      pressKey(' '); // start
      pressKey('ArrowDown'); // mueve item-1 a posición 1
      const spy = vi.fn();
      container.addEventListener('itemsReordered', spy);
      pressKey('ArrowUp'); // mueve de vuelta
      expect(getCurrentDOMOrder()).toEqual(['item-1', 'item-2', 'item-3']);
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({
        detail: { from: 1, to: 0 },
      }));
    });

    it('should not move beyond boundaries with ArrowLeft', () => {
      pressKey(' '); // start
      pressKey('ArrowLeft'); // ya está en el principio
      expect(getCurrentDOMOrder()).toEqual(['item-1', 'item-2', 'item-3']);
    });

    it('should not move beyond boundaries with ArrowRight', () => {
      // Primero mover item-1 al final
      pressKey(' ');
      pressKey('ArrowDown');
      pressKey('ArrowDown'); // ahora item-1 está en índice 2
      pressKey('ArrowRight'); // intento mover más allá del final
      expect(getCurrentDOMOrder()).toEqual(['item-2', 'item-3', 'item-1']);
    });

    it('should drop on Space and remove dragging class', () => {
      pressKey(' ');
      pressKey(' '); // suelta
      expect(items[0].classList.contains('dragging')).toBe(false);
      expect((directive as any).isDragging).toBe(false);
    });

    it('should cancel with Escape and revert position', () => {
      pressKey(' ');
      const originalOrder = getCurrentDOMOrder();
      pressKey('ArrowDown'); // cambia orden
      const spy = vi.fn();
      container.addEventListener('itemsReordered', spy);
      pressKey('Escape');
      expect(getCurrentDOMOrder()).toEqual(originalOrder);
      expect(spy).toHaveBeenCalled(); // se despachó evento de reorden al revertir
      expect(items[0].classList.contains('dragging')).toBe(false);
      expect((directive as any).isDragging).toBe(false);
    });

    it('should cancel without movement and not dispatch event', () => {
      pressKey(' ');
      const spy = vi.fn();
      container.addEventListener('itemsReordered', spy);
      pressKey('Escape'); // no hubo movimiento
      expect(spy).not.toHaveBeenCalled();
      expect(items[0].classList.contains('dragging')).toBe(false);
    });
  });

  describe('without dropList', () => {
    beforeEach(() => setupDirective(false));

    it('should start dragging but not move on arrow keys', () => {
      pressKey(' ');
      expect(items[0].classList.contains('dragging')).toBe(true);
      const spy = vi.fn();
      container.addEventListener('itemsReordered', spy);
      pressKey('ArrowDown');
      pressKey('ArrowUp');
      // No se mueve porque no hay dropList
      expect(getCurrentDOMOrder()).toEqual(['item-1', 'item-2', 'item-3']);
      expect(spy).not.toHaveBeenCalled();
    });

    it('should still be able to drop and cancel', () => {
      pressKey(' ');
      pressKey(' '); // drop
      expect(items[0].classList.contains('dragging')).toBe(false);
    });
  });

  it('should create announcer if none exists', () => {
    expect(getAnnouncer()).toBeNull();
    setupDirective(true);
    pressKey(' ');
    const announcer = getAnnouncer();
    expect(announcer).not.toBeNull();
    expect(announcer!.getAttribute('aria-live')).toBe('polite');
  });
});