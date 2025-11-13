import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Album } from '../models/Album';

@Injectable({
  providedIn: 'root',
})
export class AlbumService {
  // URL de ejemplo: API pública de JSONPlaceholder para fotos
  // Cambiá esta URL por la de tu propia API si usás otra.
  private api = 'https://jsonplaceholder.typicode.com/photos'
  constructor(private http: HttpClient) {}

  getAll(): Observable<any> {
    return this.http.get(this.api)
  }

  save(a: Album): Observable<any> {
    return this.http.post(this.api, a)
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.api}/${id}`)
  }

  update(a: Album): Observable<any> {
    return this.http.put(`${this.api}/${a.albumId}`, a)
  }
}
