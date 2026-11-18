import { TestBed } from '@angular/core/testing';

import { CssVariableService } from './css-variable-service';
import { ElementRef } from '@angular/core';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';

describe('CssVariableService', () => {
  let service: CssVariableService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CssVariableService],
    });
    service = TestBed.inject(CssVariableService);
  });

  afterEach(() => {
    vi.restoreAllMocks(); // Restaura todos los espías después de cada prueba
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getColorFromCSS', () => {
    it('should return trimmed CSS variable value when non-empty', () => {
      const getPropertyValueMock = vi.fn().mockReturnValue('  #ffffff  ');
      const computedStyleMock = {
        getPropertyValue: getPropertyValueMock,
      } as unknown as CSSStyleDeclaration;

      vi.spyOn(window, 'getComputedStyle').mockReturnValue(computedStyleMock);

      const result = service.getColorFromCSS('--my-color');

      expect(window.getComputedStyle).toHaveBeenCalledWith(document.documentElement);
      expect(getPropertyValueMock).toHaveBeenCalledWith('--my-color');
      expect(result).toBe('#ffffff');
    });

    it('should return fallback "#000000" when variable value is empty', () => {
      const getPropertyValueMock = vi.fn().mockReturnValue('');
      const computedStyleMock = {
        getPropertyValue: getPropertyValueMock,
      } as unknown as CSSStyleDeclaration;

      vi.spyOn(window, 'getComputedStyle').mockReturnValue(computedStyleMock);

      const result = service.getColorFromCSS('--missing-color');

      expect(result).toBe('#000000');
    });

    it('should return fallback "#000000" when variable value contains only spaces', () => {
      const getPropertyValueMock = vi.fn().mockReturnValue('   ');
      const computedStyleMock = {
        getPropertyValue: getPropertyValueMock,
      } as unknown as CSSStyleDeclaration;

      vi.spyOn(window, 'getComputedStyle').mockReturnValue(computedStyleMock);

      const result = service.getColorFromCSS('--spaces');

      expect(result).toBe('#000000');
    });
  });

  describe('generateRandomColor', () => {
    it('should return "#000000" when Math.random returns 0', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0);

      const color = service.generateRandomColor();

      expect(color).toBe('#000000');
    });

    it('should return "#FFFFFF" when Math.random returns near 1', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.999);

      const color = service.generateRandomColor();

      expect(color).toBe('#FFFFFF');
    });

    it('should return a valid hex color format', () => {
      const color = service.generateRandomColor();

      expect(color).toMatch(/^#[0-9A-F]{6}$/);
    });
  });

  describe('generateRandomColors', () => {
    it('should return an array with specified length', () => {
      const colors = service.generateRandomColors(5);

      expect(Array.isArray(colors)).toBe(true);
      expect(colors).toHaveLength(5);
    });

    it('should call generateRandomColor for each element', () => {
      const spy = vi.spyOn(service, 'generateRandomColor').mockReturnValue('#123456');

      const colors = service.generateRandomColors(3);

      expect(spy).toHaveBeenCalledTimes(3);
      expect(colors).toEqual(['#123456', '#123456', '#123456']);
    });

    it('should return empty array when count is 0', () => {
      const colors = service.generateRandomColors(0);

      expect(colors).toEqual([]);
    });

    it('should return empty array for negative count', () => {
      const colors = service.generateRandomColors(-2);

      expect(colors).toEqual([]);
    });
  });

  describe('getColorBackground', () => {
    it('should return fallback "#000000" when element is undefined', () => {
      const result = service.getColorBackground(undefined);

      expect(result).toBe('#000000');
    });

    it('should return backgroundColor from computed style of the element', () => {
      const mockElement = {
        nativeElement: document.createElement('div'),
      } as ElementRef<HTMLDivElement>;

      const getComputedStyleSpy = vi
        .spyOn(window, 'getComputedStyle')
        .mockReturnValue({
          backgroundColor: 'rgb(255, 0, 0)',
        } as CSSStyleDeclaration);

      const result = service.getColorBackground(mockElement);

      expect(getComputedStyleSpy).toHaveBeenCalledWith(mockElement.nativeElement);
      expect(result).toBe('rgb(255, 0, 0)');
    });

    it('should return whatever backgroundColor value is (even empty string)', () => {
      const mockElement = {
        nativeElement: document.createElement('div'),
      } as ElementRef<HTMLDivElement>;

      vi.spyOn(window, 'getComputedStyle').mockReturnValue({
        backgroundColor: '',
      } as CSSStyleDeclaration);

      const result = service.getColorBackground(mockElement);

      expect(result).toBe('');
    });
  });
});