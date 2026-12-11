import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from '../core/api';
export interface MessageContact { nom: string; email: string; sujet: string; message: string; }
@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly http = inject(HttpClient);
  envoyer(m: MessageContact) { return this.http.post<{ message: string }>(`${API_URL}/contact`, m); }
}