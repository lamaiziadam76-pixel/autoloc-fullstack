import { Injectable, signal } from '@angular/core';
export interface Toast { id: number; texte: string; type: 'succes' | 'erreur'; }
@Injectable({ providedIn: 'root' })
export class ToastService {
  private compteur = 0;
  readonly toasts = signal<Toast[]>([]);
  succes(texte: string): void { this.ajouter(texte, 'succes'); }
  erreur(texte: string): void { this.ajouter(texte, 'erreur'); }
  fermer(id: number): void { this.toasts.update((l) => l.filter((t) => t.id !== id)); }
  private ajouter(texte: string, type: Toast['type']): void {
    const id = ++this.compteur;
    this.toasts.update((l) => [...l, { id, texte, type }]);
    setTimeout(() => this.fermer(id), 4000);
  }
}