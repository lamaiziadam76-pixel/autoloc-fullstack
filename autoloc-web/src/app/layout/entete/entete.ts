import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
@Component({
  selector: 'app-entete',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="sticky top-0 z-50 bg-brand-900 shadow-lg">
      <nav class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <a routerLink="/" class="flex items-center gap-2 text-xl font-bold text-white"><span class="rounded-md bg-brand-500 px-2 py-0.5 text-sm font-extrabold">AL</span> AutoLoc Maroc</a>
        <button type="button" class="rounded p-1 text-2xl text-white md:hidden" (click)="menuOuvert.update(o => !o)">☰</button>
        <ul class="gap-2" [class]="menuOuvert() ? 'absolute right-4 top-16 flex flex-col rounded-lg bg-brand-900 p-3 shadow-xl md:static md:flex-row md:p-0 md:shadow-none' : 'hidden md:flex'">
          @for (lien of liens; track lien.chemin) {
            <li><a [routerLink]="lien.chemin" routerLinkActive="bg-brand-500 text-white" [routerLinkActiveOptions]="{ exact: lien.chemin === '/' }" (click)="menuOuvert.set(false)" class="block rounded-lg px-4 py-2 text-slate-300 transition hover:bg-brand-500 hover:text-white">{{ lien.libelle }}</a></li>
          }
        </ul>
      </nav>
    </header>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Entete {
  protected readonly menuOuvert = signal(false);
  protected readonly liens = [
    { chemin: '/', libelle: 'Accueil' },
    { chemin: '/catalogue', libelle: 'Nos Voitures' },
    { chemin: '/actualites', libelle: 'Promos & Actus' },
    { chemin: '/inscription', libelle: 'Inscription' },
    { chemin: '/contact', libelle: 'Contact' },
  ];
}