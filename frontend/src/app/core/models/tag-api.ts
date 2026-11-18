import { Observable } from "rxjs";
import { Tag } from "./tag";

export interface TagApi {
    getTags(): Observable<Tag[]>;
    getTag(tagName: string): Observable<Tag[]>;
    createTag(tag: Tag): Observable<Tag>;
    getOrCreateTag(tag: Tag): Observable<Tag>;
    deleteTag(tag: Tag): Observable<Tag>;
}
