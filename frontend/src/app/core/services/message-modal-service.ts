import { inject, Injectable } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { MessageModal } from '../components/message-modal/message-modal';
import { catchError, from, Observable, of } from 'rxjs';
import { MessageModalApi } from '../models/message-modal-api';

@Injectable({
    providedIn: 'root',
})
export class MessageModalService implements MessageModalApi {
    private readonly modalServicce = inject(NgbModal);

    openMessageModal(textDescription: string, textTittle: string, iconClass: string): Observable<boolean> {
        const modalRef = this.modalServicce.open(MessageModal)

        modalRef.componentInstance.textTittle = textTittle;
        modalRef.componentInstance.textDescription = textDescription;
        modalRef.componentInstance.iconClass = iconClass;

        return from(modalRef.result).pipe(
            catchError(() => of(false))
        );
    }
}
