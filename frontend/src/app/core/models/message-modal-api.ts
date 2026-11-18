import { Observable } from "rxjs";

export interface MessageModalApi {
    openMessageModal(textDescription: string, textTittle: string, iconClass: string): Observable<boolean>;
}
