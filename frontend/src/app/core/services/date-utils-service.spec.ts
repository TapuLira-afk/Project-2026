import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { DateUtilsService } from './date-utils-service';

describe('DateUtilsService', () => {
  let service: DateUtilsService;

  beforeEach(() => {
    // Fijar la fecha actual para tests deterministas
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2025-01-15T12:00:00'));
    service = new DateUtilsService();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('isOverdue', () => {
    it('should return false when dueDate is undefined', () => {
      expect(service.isOverdue(undefined as unknown as string)).toBe(false);
    });

    it('should return false when dueDate is null', () => {
      expect(service.isOverdue(null as unknown as string)).toBe(false);
    });

    it('should return false when dueDate is an empty string', () => {
      expect(service.isOverdue('')).toBe(false);
    });

    it('should return false when dueDate is today', () => {
      expect(service.isOverdue('2025-01-15')).toBe(false);
    });

    it('should return true when dueDate is yesterday', () => {
      expect(service.isOverdue('2025-01-14')).toBe(true);
    });

    it('should return false when dueDate is tomorrow', () => {
      expect(service.isOverdue('2025-01-16')).toBe(false);
    });

    it('should handle Date object correctly (tomorrow)', () => {
      const tomorrow = new Date('2025-01-16T10:00:00');
      expect(service.isOverdue(tomorrow)).toBe(false);
    });

    it('should handle Date object correctly (yesterday)', () => {
      const yesterday = new Date('2025-01-14T23:59:59');
      expect(service.isOverdue(yesterday)).toBe(true);
    });

    it('should ignore time part and compare only dates (today with later time)', () => {
      const todayLater = new Date('2025-01-15T23:59:59');
      expect(service.isOverdue(todayLater)).toBe(false);
    });

    it('should ignore time part and compare only dates (today with earlier time)', () => {
      const todayEarlier = new Date('2025-01-15T00:00:01');
      expect(service.isOverdue(todayEarlier)).toBe(false);
    });

    it('should return false for invalid date strings', () => {
      expect(service.isOverdue('not-a-date')).toBe(false);
    });

    it('should return false for invalid Date object', () => {
      const invalidDate = new Date('invalid');
      expect(service.isOverdue(invalidDate)).toBe(false);
    });
  });
});