import { ChangeDetectionStrategy, Component, effect, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ToastService } from '../../core/toast.service';
import { VoituresService } from '../../voitures/voitures.service';
@Component({
  selector: 'app-formulaire-voiture',
  imports: [FormsModule, RouterLink],
  template: `
    <section class="mx-auto max-w-xl px-4 py-10">
      <h1 class="mb-6 text-3xl font-bold text-brand-900">{{ id() ? 'Modifier le véhicule' : 'Nouveau véhicule' }}</h1>
      <form (ngSubmit)="enregistrer()" class="space-y-4 rounded-lg bg-white p-6 shadow-sm">
        <input name="marque" [(ngModel)]="marque" placeholder="Marque" required class="w-full rounded-lg border px-3 py-2" />
        <input name="modele" [(ngModel)]="modele" placeholder="Modèle" required class="w-full rounded-lg border px-3 py-2" />
        <select name="categorie" [(ngModel)]="categorie" class="w-full rounded-lg border px-3 py-2">
          @for (cat of ['Citadine', 'SUV', 'Berline', 'Électrique']; track cat) { <option [value]="cat">{{ cat }}</option> }
        </select>
        <input type="number" name="prixJour" [(ngModel)]="prixJour" required class="w-full rounded-lg border px-3 py-2" />
        <input name="image" [(ngModel)]="image" class="w-full rounded-lg border px-3 py-2" />
        <label class="flex items-center gap-2"><input type="checkbox" name="dispo" [(ngModel)]="dispo" /> Disponible</label>
        <div class="flex justify-end gap-3">
          <a routerLink="/admin/voitures" class="rounded-lg bg-slate-200 px-4 py-2">Annuler</a>
          <button type="submit" class="rounded-lg bg-brand-500 px-4 py-2 font-semibold text-white">Enregistrer</button>
        </div>
      </form>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormulaireVoiture {
  private readonly service = inject(VoituresService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  readonly id = input<string>();
  protected readonly marque = signal('');
  protected readonly modele = signal('');
  protected readonly categorie = signal('Citadine');
  protected readonly prixJour = signal(300);
  protected readonly image = signal('https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=800&q=80');
  protected readonly dispo = signal(true);
  private readonly existante = rxResource({ params: () => (this.id() ? { id: Number(this.id()) } : undefined), stream: ({ params }) => this.service.obtenir(params.id) });
  constructor() {
    effect(() => {
      const v = this.existante.value();
      if (!v) return;
      this.marque.set(v.marque); this.modele.set(v.modele); this.categorie.set(v.categorie); this.prixJour.set(v.prixJour); this.image.set(v.image); this.dispo.set(v.dispo);
    });
  }
  protected enregistrer(): void {
    const d = { marque: this.marque(), modele: this.modele(), categorie: this.categorie(), prixJour: Number(this.prixJour()), image: this.image(), dispo: this.dispo() };
    (this.id() ? this.service.modifier(Number(this.id()), d) : this.service.creer(d)).subscribe({
      next: () => { this.toast.succes('Véhicule enregistré.'); this.router.navigateByUrl('/admin/voitures'); },
    });
  }
}