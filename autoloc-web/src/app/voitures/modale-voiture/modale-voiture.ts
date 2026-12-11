import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Voiture } from '../voiture.model';
@Component({
  selector: 'app-modale-voiture',
  imports: [RouterLink],
  host: { '(document:keydown.escape)': 'fermer.emit()' },
  template: `
    <div class="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4" (click)="fermer.emit()">
      <div class="w-full max-w-2xl overflow-hidden rounded-xl bg-white shadow-2xl" (click)="$event.stopPropagation()">
        <header class="flex items-center justify-between bg-brand-900 px-6 py-4 text-white">
          <h2 class="text-lg font-bold">{{ voiture().marque }} {{ voiture().modele }}</h2>
          <button type="button" class="text-2xl" (click)="fermer.emit()">×</button>
        </header>
        <div class="grid gap-6 p-6 md:grid-cols-3">
          <img [src]="voiture().image" [alt]="voiture().modele" class="h-44 w-full rounded-lg object-cover" />
          <div class="space-y-2 md:col-span-2">
            <p><strong>Catégorie :</strong> {{ voiture().categorie }}</p>
            <p><strong>Tarif :</strong> {{ voiture().prixJour }} DH / jour</p>
            <a [routerLink]="['/catalogue', voiture().id]" class="mt-2 inline-block text-sm font-semibold text-brand-500 underline" (click)="fermer.emit()">Voir la fiche complète →</a>
          </div>
        </div>
        <footer class="flex justify-end gap-3 bg-slate-50 px-6 py-4">
          <button type="button" class="rounded-lg bg-slate-200 px-4 py-2" (click)="fermer.emit()">Fermer</button>
          <button type="button" [disabled]="!voiture().dispo" (click)="reserver.emit(voiture())" class="rounded-lg bg-brand-500 px-4 py-2 font-semibold text-white disabled:bg-slate-300">Réserver</button>
        </footer>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModaleVoiture {
  readonly voiture = input.required<Voiture>();
  readonly fermer = output<void>();
  readonly reserver = output<Voiture>();
}