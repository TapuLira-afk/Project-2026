import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { Tag } from "../models/tag";
import { TagApi } from "../models/tag-api";
import { environment } from './../../../environments/environment';

@Injectable({
    providedIn: 'root',
})
export class TagServices implements TagApi {

    private readonly backendUrl = `${environment.apiUrl}/api/tags`;
    private readonly http = inject(HttpClient);

    getTags(): Observable<Tag[]> {
        return this.http.get<Tag[]>(this.backendUrl);
    }

    getTag(tagName: string): Observable<Tag[]> {
        return this.http.get<Tag[]>(`${this.backendUrl}/${tagName}`);
    }

    createTag(tag: Tag): Observable<Tag> {
        return this.http.post<Tag>(this.backendUrl, tag);
    }

    getOrCreateTag(tag: Tag): Observable<Tag> {
        return this.http.post<Tag>(`${this.backendUrl}/get-or-create`, tag);
    }

    deleteTag(tag: Tag): Observable<Tag> {
        return this.http.delete<Tag>(`${this.backendUrl}/${tag.id}`);
    }

}
