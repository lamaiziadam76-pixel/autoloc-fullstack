import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { API_URL } from '../../core/api';
@Component({
  selector: 'app-actualites',
  template: `
    <section class="bg-brand-900 py-12 text-center text-white"><h1 class="text-4xl font-bold">Promos & Actualités AutoLoc</h1></section>
    <section class="mx-auto max-w-4xl space-y-6 px-4 py-10">
      @for (actu of ressource.value() ?? []; track actu.id) {
        <article class="rounded-xl border-l-4 border-brand-500 bg-white p-6 shadow-sm">
          <span class="text-xs font-semibold text-slate-400">{{ actu.date }}</span>
          <h2 class="mt-1 text-xl font-bold text-brand-900">{{ actu.titre }}</h2>
          <p class="mt-2 text-slate-600">{{ actu.resume }}</p>
        </article>
      }
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Actualites {
  private readonly http = inject(HttpClient);
  protected readonly ressource = rxResource({ stream: () => this.http.get<{ id: number; titre: string; date: string; resume: string }[]>(`${API_URL}/actualites`) });
}