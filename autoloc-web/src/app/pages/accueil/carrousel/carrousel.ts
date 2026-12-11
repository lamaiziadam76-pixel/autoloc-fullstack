import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
@Component({
  selector: 'app-carrousel',
  template: `
    <section class="relative h-72 overflow-hidden bg-brand-900 md:h-[26rem]" (mouseenter)="enPause.set(true)" (mouseleave)="enPause.set(false)">
      <img [src]="courante().image" [alt]="courante().titre" class="h-full w-full object-cover opacity-60" />
      <div class="absolute inset-0 flex flex-col items-center justify-center px-4 text-center text-white">
        <h2 class="text-3xl font-bold md:text-5xl">{{ courante().titre }}</h2>
        <p class="mt-3 text-lg md:text-xl">{{ courante().texte }}</p>
      </div>
      <button type="button" (click)="precedente()" class="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/40 px-3 py-2 text-white">&lt;</button>
      <button type="button" (click)="suivante()" class="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/40 px-3 py-2 text-white">&gt;</button>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Carrousel {
  protected readonly diapos = [
    { image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1400&q=80', titre: 'Bienvenue chez AutoLoc Maroc', texte: 'Louez la voiture idéale partout au Royaume' },
    { image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1400&q=80', titre: 'SUV, Citadines & Électriques', texte: 'Une flotte récente, assurée et entretenue' },
    { image: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=1400&q=80', titre: 'Assistance 24h/24 et 7j/7', texte: 'Livraison aéroport Casablanca, Rabat, Marrakech' },
  ];
  protected readonly index = signal(0);
  protected readonly enPause = signal(false);
  protected readonly courante = computed(() => this.diapos[this.index()]);
  constructor() {
    const m = setInterval(() => { if (!this.enPause()) this.suivante(); }, 5000);
    inject(DestroyRef).onDestroy(() => clearInterval(m));
  }
  protected suivante(): void { this.index.update((i) => (i + 1) % this.diapos.length); }
  protected precedente(): void { this.index.update((i) => (i - 1 + this.diapos.length) % this.diapos.length); }
}