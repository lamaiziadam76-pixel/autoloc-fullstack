import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { API_URL } from '../../core/api';
import { ToastService } from '../../core/toast.service';
import { Voiture } from '../../voitures/voiture.model';
import { VoituresService } from '../../voitures/voitures.service';

const ADMIN_PIN = '1234';
const AUTH_KEY = 'autoloc_admin_auth';

@Component({
  selector: 'app-admin-voitures',
  imports: [RouterLink],
  template: `
    @if (!autorise()) {
      <section class="mx-auto max-w-md px-4 py-16">
        <div class="rounded-xl bg-white p-8 shadow-md border border-slate-200">
          <span class="rounded bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">ACCÈS PROTÉGÉ</span>
          <h1 class="mt-3 text-2xl font-bold text-brand-900">Code Administrateur</h1>
          <p class="mt-1 text-sm text-slate-600">Entrez le code PIN pour accéder au tableau de bord.</p>
          <form (submit)="verifierCode($event)" class="mt-6 space-y-4">
            <input
              type="password"
              placeholder="Code admin (ex: 1234)"
              required
              class="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-brand-500 focus:outline-none"
            />
            @if (erreurCode()) {
              <p class="text-sm font-medium text-red-600">{{ erreurCode() }}</p>
            }
            <button type="submit" class="w-full rounded-lg bg-brand-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-800">
              Déverrouiller l'espace Admin
            </button>
          </form>
        </div>
      </section>
    } @else {
      <section class="mx-auto max-w-6xl px-4 py-10">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span class="rounded bg-amber-100 px-2 py-1 text-xs font-bold text-amber-800">ESPACE ADMIN</span>
            <h1 class="mt-1 text-3xl font-bold text-brand-900">Tableau de Bord AutoLoc</h1>
          </div>
          <div class="flex flex-wrap gap-3">
            <a routerLink="/" class="rounded-lg border bg-white px-4 py-2 text-sm font-semibold">← Site Client</a>
            <a routerLink="nouveau" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white">+ Véhicule</a>
            <button type="button" (click)="verrouiller()" class="rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100">
              Verrouiller
            </button>
          </div>
        </div>

        <div class="mt-6 flex flex-wrap gap-2 border-b pb-3">
          <button type="button" (click)="tab.set('v'); vRes.reload()" class="rounded-lg px-4 py-2 text-sm font-semibold" [class]="tab()==='v'?'bg-brand-900 text-white':'bg-white'">
            Véhicules ({{ (vRes.value()??[]).length }})
          </button>
          <button type="button" (click)="tab.set('r'); rRes.reload()" class="rounded-lg px-4 py-2 text-sm font-semibold" [class]="tab()==='r'?'bg-brand-900 text-white':'bg-white'">
            Réservations ({{ (rRes.value()??[]).length }})
          </button>
          <button type="button" (click)="tab.set('c'); cRes.reload()" class="rounded-lg px-4 py-2 text-sm font-semibold" [class]="tab()==='c'?'bg-brand-900 text-white':'bg-white'">
            Clients ({{ (cRes.value()??[]).length }})
          </button>
          <button type="button" (click)="tab.set('m'); mRes.reload()" class="rounded-lg px-4 py-2 text-sm font-semibold" [class]="tab()==='m'?'bg-brand-900 text-white':'bg-white'">
            Messages Contact ({{ (mRes.value()??[]).length }})
          </button>
        </div>

        @if (tab()==='v') {
          <table class="mt-4 w-full rounded-lg bg-white text-left text-sm shadow-sm">
            <thead class="bg-brand-900 text-white"><tr><th class="p-3">Photo</th><th class="p-3">Véhicule</th><th class="p-3">Catégorie</th><th class="p-3">Prix/j</th><th class="p-3">Actions</th></tr></thead>
            <tbody>
              @for (v of vRes.value()??[]; track v.id) {
                <tr class="border-t">
                  <td class="p-3"><img [src]="v.image" class="h-12 w-20 rounded object-cover"/></td>
                  <td class="p-3 font-bold">{{ v.marque }} {{ v.modele }}</td>
                  <td class="p-3">{{ v.categorie }}</td>
                  <td class="p-3">{{ v.prixJour }} DH</td>
                  <td class="space-x-2 p-3">
                    <a [routerLink]="[v.id,'modifier']" class="rounded border border-brand-500 px-2 py-1 text-brand-500">Modifier</a>
                    <button type="button" (click)="del(v)" class="rounded border border-red-500 px-2 py-1 text-red-600">Supprimer</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        }

        @if (tab()==='r') {
          <table class="mt-4 w-full rounded-lg bg-white text-left text-sm shadow-sm">
            <thead class="bg-brand-900 text-white">
              <tr><th class="p-3">#</th><th class="p-3">Véhicule</th><th class="p-3">Prix/j</th><th class="p-3">Date</th><th class="p-3">Statut</th><th class="p-3">Actions</th></tr>
            </thead>
            <tbody>
              @for (r of rRes.value()??[]; track r.id) {
                <tr class="border-t">
                  <td class="p-3">{{ r.id }}</td>
                  <td class="p-3 font-bold">{{ r.voiture }}</td>
                  <td class="p-3">{{ r.prixJour }} DH</td>
                  <td class="p-3">{{ r.date }}</td>
                  <td class="p-3 font-semibold" [class]="r.statut === 'Confirmée' ? 'text-green-700' : 'text-amber-600'">{{ r.statut }}</td>
                  <td class="space-x-2 p-3">
                    @if (r.statut !== 'Confirmée') {
                      <button type="button" (click)="confirmerRes(r)" class="rounded border border-green-600 px-2 py-1 text-green-700 hover:bg-green-50">Confirmer</button>
                    }
                    <button type="button" (click)="supprimerRes(r)" class="rounded border border-red-500 px-2 py-1 text-red-600 hover:bg-red-50">Annuler</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        }

        @if (tab()==='c') {
          <table class="mt-4 w-full rounded-lg bg-white text-left text-sm shadow-sm">
            <thead class="bg-brand-900 text-white"><tr><th class="p-3">#</th><th class="p-3">Client</th><th class="p-3">Email</th><th class="p-3">Tél</th><th class="p-3">Profil</th><th class="p-3">Actions</th></tr></thead>
            <tbody>
              @for (c of cRes.value()??[]; track c.id) {
                <tr class="border-t">
                  <td class="p-3">{{ c.id }}</td>
                  <td class="p-3 font-bold">{{ c.prenom }} {{ c.nom }}</td>
                  <td class="p-3">{{ c.email }}</td>
                  <td class="p-3">{{ c.telephone }}</td>
                  <td class="p-3 uppercase text-brand-500">{{ c.type }}</td>
                  <td class="space-x-2 p-3">
                    <button type="button" (click)="copierTexte(c.email, 'Email copié')" class="rounded border border-slate-300 px-2 py-1 text-slate-700 hover:bg-slate-50">Copier Email</button>
                    <a [href]="'mailto:' + c.email + '?subject=AutoLoc%20Maroc'" class="inline-block rounded border border-brand-500 px-2 py-1 text-brand-500 hover:bg-brand-50">Répondre</a>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        }

        @if (tab()==='m') {
          <table class="mt-4 w-full rounded-lg bg-white text-left text-sm shadow-sm">
            <thead class="bg-brand-900 text-white"><tr><th class="p-3">#</th><th class="p-3">Nom</th><th class="p-3">Email</th><th class="p-3">Sujet</th><th class="p-3">Message</th><th class="p-3">Actions</th></tr></thead>
            <tbody>
              @for (m of mRes.value()??[]; track m.id) {
                <tr class="border-t">
                  <td class="p-3">{{ m.id }}</td>
                  <td class="p-3 font-bold">{{ m.nom }}</td>
                  <td class="p-3">{{ m.email }}</td>
                  <td class="p-3">{{ m.sujet }}</td>
                  <td class="p-3">{{ m.message }}</td>
                  <td class="space-x-2 p-3">
                    <button type="button" (click)="copierTexte(m.email, 'Email copié')" class="rounded border border-slate-300 px-2 py-1 text-slate-700 hover:bg-slate-50">Copier Email</button>
                    <a [href]="lienReponse(m)" class="inline-block rounded border border-brand-500 px-2 py-1 text-brand-500 hover:bg-brand-50">Répondre</a>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        }
      </section>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminVoitures {
  private readonly service = inject(VoituresService);
  private readonly http = inject(HttpClient);
  private readonly toast = inject(ToastService);

  protected readonly autorise = signal(sessionStorage.getItem(AUTH_KEY) === '1');
  protected readonly erreurCode = signal('');
  protected readonly tab = signal<'v'|'r'|'c'|'m'>('v');

  protected readonly vRes = rxResource({ stream: () => this.service.lister() });
  protected readonly rRes = rxResource({ stream: () => this.http.get<any[]>(`${API_URL}/reservations`) });
  protected readonly cRes = rxResource({ stream: () => this.http.get<any[]>(`${API_URL}/clients`) });
  protected readonly mRes = rxResource({ stream: () => this.http.get<any[]>(`${API_URL}/contact`) });

  protected verifierCode(event: Event): void {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const input = form.querySelector('input');
    if ((input?.value ?? '').trim() === ADMIN_PIN) {
      sessionStorage.setItem(AUTH_KEY, '1');
      this.erreurCode.set('');
      this.autorise.set(true);
    } else {
      this.erreurCode.set('Code incorrect. Réessayez.');
    }
  }

  protected verrouiller(): void {
    sessionStorage.removeItem(AUTH_KEY);
    this.autorise.set(false);
  }

  protected copierTexte(valeur: string, label: string): void {
    if (!valeur) return;
    navigator.clipboard?.writeText(valeur).then(() => {
      this.toast.succes(`${label} : ${valeur}`);
    });
  }

  protected lienReponse(m: any): string {
    const sujet = encodeURIComponent(`Réponse AutoLoc : ${m.sujet || 'Votre message'}`);
    const corps = encodeURIComponent(`Bonjour ${m.nom},\n\nSuite à votre message :\n"${m.message}"\n\nCordialement,\nÉquipe AutoLoc Maroc`);
    return `mailto:${m.email}?subject=${sujet}&body=${corps}`;
  }

  protected confirmerRes(r: any): void {
    this.http.put(`${API_URL}/reservations/${r.id}`, { statut: 'Confirmée' }).subscribe(() => {
      this.toast.succes(`Réservation #${r.id} confirmée.`);
      this.rRes.reload();
    });
  }

  protected supprimerRes(r: any): void {
    if (confirm(`Annuler la réservation #${r.id} (${r.voiture}) ?`)) {
      this.http.delete(`${API_URL}/reservations/${r.id}`).subscribe(() => {
        this.toast.succes('Réservation supprimée.');
        this.rRes.reload();
      });
    }
  }

  protected del(v: Voiture): void {
    if (confirm(`Supprimer ${v.marque} ${v.modele} ?`)) {
      this.service.supprimer(v.id).subscribe(() => {
        this.toast.succes('Supprimé.');
        this.vRes.reload();
      });
    }
  }
}