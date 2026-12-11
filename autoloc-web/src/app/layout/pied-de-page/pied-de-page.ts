import { ChangeDetectionStrategy, Component } from '@angular/core';
@Component({
  selector: 'app-pied-de-page',
  template: `<footer class="mt-16 bg-brand-900 py-8 text-center text-slate-300"><p>&copy; {{ annee }} AutoLoc Maroc — Tous droits réservés</p></footer>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PiedDePage { protected readonly annee = new Date().getFullYear(); }