import { TestBed } from '@angular/core/testing';

import { ToastService } from './toast-service';
import { ToastInfo } from '../models/toast-info';



describe('ToastService (Integration)', () => {
  let service: ToastService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ToastService],
    });
    service = TestBed.inject(ToastService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should start with an empty toast list', () => {
    expect(service.toasts()).toEqual([]);
  });

  it('should add a toast with show()', () => {
    const toast: ToastInfo = { header: 'Success', body: 'Data saved correctly', icon: 'check' };
    service.show(toast);

    expect(service.toasts()).toContain(toast);
    expect(service.toasts()).toHaveLength(1);
  });

  it('should remove a specific toast with remove()', () => {
    const toast1: ToastInfo = { header: 'Notification', body: 'First message', delay: 5000 };
    const toast2: ToastInfo = { header: 'Error', body: 'Something went wrong', classname: 'bg-danger' };

    service.show(toast1);
    service.show(toast2);
    service.remove(toast1);

    expect(service.toasts()).toEqual([toast2]);
    expect(service.toasts()).toHaveLength(1);
  });

  it('should clear all toasts with clear()', () => {
    service.show({ header: 'One', delay: 3000 });
    service.show({ header: 'Two', icon: 'info' });

    service.clear();

    expect(service.toasts()).toEqual([]);
    expect(service.toasts()).toHaveLength(0);
  });

  it('should update the signal immutably when adding', () => {
    const initialArray = service.toasts();
    const toast: ToastInfo = { header: 'Immutable', body: 'New array' };

    service.show(toast);
    const updatedArray = service.toasts();

    expect(updatedArray).not.toBe(initialArray);
    expect(updatedArray).toEqual([toast]);
  });

  it('should maintain immutability when removing a toast', () => {
    const toast1: ToastInfo = { header: 'A', body: 'First' };
    const toast2: ToastInfo = { header: 'B', body: 'Second' };
    service.show(toast1);
    service.show(toast2);

    const arrayBeforeRemove = service.toasts();
    service.remove(toast1);
    const arrayAfterRemove = service.toasts();

    expect(arrayAfterRemove).not.toBe(arrayBeforeRemove);
    expect(arrayAfterRemove).toEqual([toast2]);
  });
});