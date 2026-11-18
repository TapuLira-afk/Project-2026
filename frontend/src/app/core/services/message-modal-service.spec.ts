import { TestBed } from '@angular/core/testing';

import { MessageModalService } from './message-modal-service';
import { firstValueFrom } from 'rxjs';
import { MessageModal } from '../components/message-modal/message-modal';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

describe('MessageModalService (Integration)', () => {
  let service: MessageModalService;
  let mockModalService: {
    open: ReturnType<typeof vi.fn>;
  };

  let mockModalRef: {
    componentInstance: any;
    result: Promise<any>;
  };

  beforeEach(() => {
    // Creamos un objeto para la instancia del componente
    const componentInstance = {
      textTittle: '',
      textDescription: '',
      iconClass: '',
    };

    // Mock del modalRef con result como promesa
    mockModalRef = {
      componentInstance,
      result: Promise.resolve(true), // por defecto éxito
    };

    mockModalService = {
      open: vi.fn().mockReturnValue(mockModalRef),
    };

    TestBed.configureTestingModule({
      providers: [
        MessageModalService,
        { provide: NgbModal, useValue: mockModalService },
        // Se mockea el componente MessageModal para no depender de su implementación
        { provide: MessageModal, useValue: {} },
      ],
    });

    service = TestBed.inject(MessageModalService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('openMessageModal', () => {
    it('should open the modal with MessageModal component', () => {
      service.openMessageModal('desc', 'title', 'icon-class');

      expect(mockModalService.open).toHaveBeenCalledTimes(1);
      expect(mockModalService.open).toHaveBeenCalledWith(MessageModal);
    });

    it('should assign title, description, and iconClass to the component instance', () => {
      const title = 'Test Title';
      const description = 'Test Description';
      const icon = 'bi-info-circle';

      service.openMessageModal(description, title, icon);

      const instance = mockModalRef.componentInstance;
      expect(instance.textTittle).toBe(title);
      expect(instance.textDescription).toBe(description);
      expect(instance.iconClass).toBe(icon);
    });

    it('should emit true when modal result resolves to true', async () => {
      // Simulamos que el modal se cierra con resultado true
      mockModalRef.result = Promise.resolve(true);

      const result = await firstValueFrom(
        service.openMessageModal('desc', 'title', 'icon')
      );

      expect(result).toBe(true);
    });

    it('should emit false when modal result is rejected', async () => {
      // Simulamos un rechazo (por ejemplo, dismiss)
      mockModalRef.result = Promise.reject('dismissed');

      const result = await firstValueFrom(
        service.openMessageModal('desc', 'title', 'icon')
      );

      expect(result).toBe(false);
    });

    it('should emit false when modal result resolves to false', async () => {
      // Aunque lo normal es que sea boolean, probamos con false
      mockModalRef.result = Promise.resolve(false);

      const result = await firstValueFrom(
        service.openMessageModal('desc', 'title', 'icon')
      );

      expect(result).toBe(false);
    });
  });
});