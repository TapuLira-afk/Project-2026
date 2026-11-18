import { Component, inject, Input } from '@angular/core';
import { NgbActiveModal, NgbTooltip } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-message-modal',
  imports: [NgbTooltip],
  templateUrl: './message-modal.html',
  styleUrl: './message-modal.scss',
  standalone: true
})
export class MessageModal {
  private readonly activeModal = inject(NgbActiveModal);

  @Input() textDescription: string = 'default';
  @Input() textTittle: string = 'default';
  @Input() iconClass: string = 'bi bi-exclamation-triangle';

  onConfirm() {
    this.activeModal.close(true);
  }

  onCancel() {
    this.activeModal.close(false);
  }

}
