import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { VoituresService } from '../voitures.service';
@Component({
  selector: 'app-fiche-voiture',
  imports: [RouterLink],
  template: `
    <section class="mx-auto max-w-4xl px-4 py-10">
      <a routerLink="/catalogue" class="font-semibold text-brand-500 hover:underline">← Retour au catalogue</a>
      @if (voiture(); as v) {
        <article class="mt-6 grid gap-8 rounded-xl bg-white p-6 shadow-md md:grid-cols-3">
          <img [src]="v.image" [alt]="v.modele" class="h-56 w-full rounded-lg object-cover" />
          <div class="space-y-3 md:col-span-2">
            <h1 class="text-3xl font-bold text-brand-900">{{ v.marque }} {{ v.modele }}</h1>
            <p class="text-2xl font-extrabold text-brand-500">{{ v.prixJour }} DH / jour</p>
            <p>Statut : <strong>{{ v.dispo ? 'Disponible' : 'Louée' }}</strong></p>
          </div>
        </article>
      }
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FicheVoiture {
  private readonly service = inject(VoituresService);
  readonly id = input.required<string>();
  protected readonly ressource = rxResource({ params: () => ({ id: Number(this.id()) }), stream: ({ params }) => this.service.obtenir(params.id) });
  protected readonly voiture = computed(() => this.ressource.value());
}