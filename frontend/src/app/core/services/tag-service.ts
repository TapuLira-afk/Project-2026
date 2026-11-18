import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { Tag } from "../models/tag";
import { TagApi } from "../models/tag-api";
import { TAG_URL } from "../../shared/constants/constants";

@Injectable({
    providedIn: 'root',
})
export class TagServices implements TagApi {

    private readonly http = inject(HttpClient);

    getTags(): Observable<Tag[]> {
        return this.http.get<Tag[]>(TAG_URL[0]);
    }

    getTag(tagName: string): Observable<Tag[]> {
        return this.http.get<Tag[]>(`${TAG_URL[0]}/${tagName}`);
    }

    createTag(tag: Tag): Observable<Tag> {
        return this.http.post<Tag>(TAG_URL[0], tag);
    }

    getOrCreateTag(tag: Tag): Observable<Tag> {
        return this.http.post<Tag>(TAG_URL[1], tag);
    }

    deleteTag(tag: Tag): Observable<Tag> {
        return this.http.delete<Tag>(`${TAG_URL[0]}/${tag.id}`);
    }

}
