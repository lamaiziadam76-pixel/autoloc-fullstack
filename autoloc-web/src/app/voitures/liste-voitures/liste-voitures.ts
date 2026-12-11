import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { API_URL } from '../../core/api';
import { ToastService } from '../../core/toast.service';
import { Voiture } from '../voiture.model';
import { VoituresService } from '../voitures.service';
import { CarteVoiture } from '../carte-voiture/carte-voiture';
import { ModaleVoiture } from '../modale-voiture/modale-voiture';
@Component({
  selector: 'app-liste-voitures',
  imports: [RouterLink, CarteVoiture, ModaleVoiture],
  template: `
    <section class="bg-brand-900 py-12 text-center text-white"><h1 class="text-4xl font-bold">Notre Parc Automobile</h1><p class="mt-2 text-slate-300">{{ voitures().length }} véhicule(s)</p></section>
    <section class="mx-auto max-w-6xl px-4 py-8">
      <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <input #champ type="search" placeholder="Rechercher..." (input)="recherche.set(champ.value)" class="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 md:max-w-md" />
        <nav class="flex flex-wrap gap-2">
          <a routerLink="/catalogue" class="rounded-full border border-brand-500 px-4 py-1 text-sm" [class]="!categorie() ? 'bg-brand-500 text-white' : 'text-brand-500'">Toutes</a>
          @for (cat of categories; track cat) { <a routerLink="/catalogue" [queryParams]="{ categorie: cat }" class="rounded-full border border-brand-500 px-4 py-1 text-sm" [class]="categorie() === cat ? 'bg-brand-500 text-white' : 'text-brand-500'">{{ cat }}</a> }
        </nav>
      </div>
      <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        @for (v of voitures(); track v.id) { <app-carte-voiture [voiture]="v" (details)="selection.set($event)" (reserver)="reserver($event)" /> }
      </div>
    </section>
    @if (selection(); as v) { <app-modale-voiture [voiture]="v" (fermer)="selection.set(null)" (reserver)="reserver($event)" /> }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListeVoitures {
  private readonly service = inject(VoituresService);
  private readonly http = inject(HttpClient);
  private readonly toast = inject(ToastService);
  readonly categorie = input<string>();
  protected readonly categories = ['Citadine', 'SUV', 'Berline', 'Électrique'];
  protected readonly recherche = signal('');
  protected readonly selection = signal<Voiture | null>(null);
  protected readonly ressource = rxResource({ params: () => ({ categorie: this.categorie() }), stream: ({ params }) => this.service.lister(params.categorie) });
  protected readonly voitures = computed(() => {
    const t = this.ressource.value() ?? [];
    const q = this.recherche().trim().toLowerCase();
    return q.length < 2 ? t : t.filter((v) => `${v.marque} ${v.modele}`.toLowerCase().includes(q));
  });
  protected reserver(v: Voiture): void {
    this.selection.set(null);
    this.http.post(`${API_URL}/reservations`, { voiture: `${v.marque} ${v.modele}`, prixJour: v.prixJour }).subscribe(() => this.toast.succes(`Réservée : ${v.marque} ${v.modele}`));
  }
}