import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Carrousel } from './carrousel/carrousel';
@Component({
  selector: 'app-accueil',
  imports: [RouterLink, Carrousel],
  template: `
    <app-carrousel />
    <section class="bg-gradient-to-br from-brand-900 to-brand-500 px-4 py-16 text-center text-white">
      <h1 class="text-4xl font-bold md:text-5xl">Votre mobilité, notre priorité</h1>
      <p class="mx-auto mt-4 max-w-xl text-lg opacity-90">Kilométrage illimité et assurance tous risques incluse.</p>
      <a routerLink="/catalogue" class="mt-8 inline-block rounded-full bg-white px-8 py-3 font-bold text-brand-900 shadow">Explorer nos véhicules</a>
    </section>
    <section class="bg-white py-12">
      <div class="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 md:grid-cols-4">
        @for (s of stats; track s.libelle) {
          <div class="rounded-lg border-t-4 border-brand-500 bg-surface p-6 text-center shadow-sm">
            <p class="text-3xl font-bold text-brand-900">{{ s.valeur }}</p>
            <p class="mt-2 text-sm text-slate-500">{{ s.libelle }}</p>
          </div>
        }
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Accueil {
  protected readonly stats = [
    { valeur: '140+', libelle: 'Véhicules disponibles' },
    { valeur: '2 400', libelle: 'Clients satisfaits' },
    { valeur: '12', libelle: 'Villes desservies' },
    { valeur: '24h/7j', libelle: 'Assistance route' },
  ];
}