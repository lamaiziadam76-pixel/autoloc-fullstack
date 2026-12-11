import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { API_URL } from '../core/api';
export interface InscriptionEntree { nom: string; prenom: string; email: string; telephone: string; type: string; motDePasse: string; }
@Injectable({ providedIn: 'root' })
export class MembresService {
  private readonly http = inject(HttpClient);
  emailExiste(email: string): Observable<boolean> {
    return this.http.get<{ existe: boolean }>(`${API_URL}/auth/email-existe`, { params: new HttpParams().set('email', email) }).pipe(map((r) => r.existe));
  }
  inscrire(d: InscriptionEntree): Observable<{ message: string }> { return this.http.post<{ message: string }>(`${API_URL}/auth/inscription`, d); }
}