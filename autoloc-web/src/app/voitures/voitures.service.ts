import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/api';
import { Voiture, VoitureEntree } from './voiture.model';
@Injectable({ providedIn: 'root' })
export class VoituresService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/voitures`;
  lister(categorie?: string, q?: string): Observable<Voiture[]> {
    let params = new HttpParams();
    if (categorie) params = params.set('categorie', categorie);
    if (q) params = params.set('q', q);
    return this.http.get<Voiture[]>(this.url, { params });
  }
  obtenir(id: number): Observable<Voiture> { return this.http.get<Voiture>(`${this.url}/${id}`); }
  creer(v: VoitureEntree): Observable<Voiture> { return this.http.post<Voiture>(this.url, v); }
  modifier(id: number, v: VoitureEntree): Observable<Voiture> { return this.http.put<Voiture>(`${this.url}/${id}`, v); }
  supprimer(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}