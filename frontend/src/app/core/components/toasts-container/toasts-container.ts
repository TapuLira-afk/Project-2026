import { Component, inject } from '@angular/core';
import { TOAST_API } from '../../../shared/tokens/tokens';
import { NgbToast } from '@ng-bootstrap/ng-bootstrap';
@Component({
  selector: 'app-toasts-container',
  imports: [NgbToast],
  templateUrl: './toasts-container.html',
  styleUrl: './toasts-container.scss',
  host: { class: 'toast-container position-fixed top-0 end-0 p-3', style: 'z-index: 1200' },
})
export class ToastsContainer {
  readonly toastService = inject(TOAST_API);
}
