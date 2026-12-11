import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Voiture } from '../voiture.model';
@Component({
  selector: 'app-carte-voiture',
  template: `
    <article class="flex h-full flex-col overflow-hidden rounded-lg bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <img [src]="voiture().image" [alt]="voiture().modele" class="h-48 w-full object-cover" />
      <div class="flex-1 p-4">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase text-brand-500">{{ voiture().categorie }}</span>
          <span class="text-lg font-extrabold text-brand-900">{{ voiture().prixJour }} DH<span class="text-xs font-normal text-slate-500">/j</span></span>
        </div>
        <h3 class="mt-1 font-bold text-brand-900">{{ voiture().marque }} {{ voiture().modele }}</h3>
        <span class="mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold" [class]="voiture().dispo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'">{{ voiture().dispo ? 'Disponible' : 'Louée' }}</span>
      </div>
      <div class="flex gap-2 p-4 pt-0">
        <button type="button" (click)="details.emit(voiture())" class="flex-1 rounded-lg border border-brand-500 px-3 py-2 text-sm font-semibold text-brand-500 hover:bg-brand-500 hover:text-white">Détails</button>
        <button type="button" [disabled]="!voiture().dispo" (click)="reserver.emit(voiture())" class="flex-1 rounded-lg bg-brand-500 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-900 disabled:bg-slate-300">Réserver</button>
      </div>
    </article>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CarteVoiture {
  readonly voiture = input.required<Voiture>();
  readonly details = output<Voiture>();
  readonly reserver = output<Voiture>();
}