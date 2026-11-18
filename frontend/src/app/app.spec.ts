import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';
import { ToastApi } from './core/models/toast-api';
import { CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ToastInfo } from './core/models/toast-info';
import { RouterTestingModule } from '@angular/router/testing';
import { TOAST_API } from './shared/tokens/tokens';

describe('App (Integration)', () => {
  let component: App;
  let fixture: ComponentFixture<App>;
  let mockToastApi: ToastApi;

  beforeEach(async () => {
    mockToastApi = {
      toasts: signal<ToastInfo[]>([]),
      show: vi.fn(),
      remove: vi.fn(),
      clear: vi.fn(),
    } as unknown as ToastApi;

    await TestBed.configureTestingModule({
      imports: [
        App,
        RouterTestingModule,
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: TOAST_API, useValue: mockToastApi },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  it('should have title signal with value "frontend"', () => {
    expect(component.title()).toBe('frontend');
  });

  it('should contain a router-outlet', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('router-outlet')).toBeTruthy();
  });

  it('should contain toasts-container', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-toasts-container')).toBeTruthy();
  });
});