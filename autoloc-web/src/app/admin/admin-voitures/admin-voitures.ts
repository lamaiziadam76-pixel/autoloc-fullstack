import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { API_URL } from '../../core/api';
import { ToastService } from '../../core/toast.service';
import { Voiture } from '../../voitures/voiture.model';
import { VoituresService } from '../../voitures/voitures.service';
@Component({
  selector: 'app-admin-voitures',
  imports: [RouterLink],
  template: `
    <section class="mx-auto max-w-6xl px-4 py-10">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div><span class="rounded bg-amber-100 px-2 py-1 text-xs font-bold text-amber-800">ESPACE ADMIN</span><h1 class="mt-1 text-3xl font-bold text-brand-900">Tableau de Bord AutoLoc</h1></div>
        <div class="flex gap-3"><a routerLink="/" class="rounded-lg border bg-white px-4 py-2 text-sm font-semibold">← Site Client</a><a routerLink="nouveau" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white">+ Véhicule</a></div>
      </div>
      <div class="mt-6 flex flex-wrap gap-2 border-b pb-3">
        <button type="button" (click)="tab.set('v')" class="rounded-lg px-4 py-2 text-sm font-semibold" [class]="tab()==='v'?'bg-brand-900 text-white':'bg-white'">Véhicules ({{ (vRes.value()??[]).length }})</button>
        <button type="button" (click)="tab.set('r'); rRes.reload()" class="rounded-lg px-4 py-2 text-sm font-semibold" [class]="tab()==='r'?'bg-brand-900 text-white':'bg-white'">Réservations ({{ (rRes.value()??[]).length }})</button>
        <button type="button" (click)="tab.set('c'); cRes.reload()" class="rounded-lg px-4 py-2 text-sm font-semibold" [class]="tab()==='c'?'bg-brand-900 text-white':'bg-white'">Clients ({{ (cRes.value()??[]).length }})</button>
        <button type="button" (click)="tab.set('m'); mRes.reload()" class="rounded-lg px-4 py-2 text-sm font-semibold" [class]="tab()==='m'?'bg-brand-900 text-white':'bg-white'">Messages Contact ({{ (mRes.value()??[]).length }})</button>
      </div>
      @if (tab()==='v') {
        <table class="mt-4 w-full rounded-lg bg-white text-left text-sm shadow-sm">
          <thead class="bg-brand-900 text-white"><tr><th class="p-3">Photo</th><th class="p-3">Véhicule</th><th class="p-3">Catégorie</th><th class="p-3">Prix/j</th><th class="p-3">Actions</th></tr></thead>
          <tbody>@for (v of vRes.value()??[]; track v.id) { <tr class="border-t"><td class="p-3"><img [src]="v.image" class="h-12 w-20 rounded object-cover"/></td><td class="p-3 font-bold">{{ v.marque }} {{ v.modele }}</td><td class="p-3">{{ v.categorie }}</td><td class="p-3">{{ v.prixJour }} DH</td><td class="space-x-2 p-3"><a [routerLink]="[v.id,'modifier']" class="rounded border border-brand-500 px-2 py-1 text-brand-500">Modifier</a><button type="button" (click)="del(v)" class="rounded border border-red-500 px-2 py-1 text-red-600">Supprimer</button></td></tr> }</tbody>
        </table>
      }
      @if (tab()==='r') {
        <table class="mt-4 w-full rounded-lg bg-white text-left text-sm shadow-sm">
          <thead class="bg-brand-900 text-white"><tr><th class="p-3">#</th><th class="p-3">Véhicule</th><th class="p-3">Prix/j</th><th class="p-3">Date</th><th class="p-3">Statut</th></tr></thead>
          <tbody>@for (r of rRes.value()??[]; track r.id) { <tr class="border-t"><td class="p-3">{{ r.id }}</td><td class="p-3 font-bold">{{ r.voiture }}</td><td class="p-3">{{ r.prixJour }} DH</td><td class="p-3">{{ r.date }}</td><td class="p-3 text-green-700 font-semibold">{{ r.statut }}</td></tr> }</tbody>
        </table>
      }
      @if (tab()==='c') {
        <table class="mt-4 w-full rounded-lg bg-white text-left text-sm shadow-sm">
          <thead class="bg-brand-900 text-white"><tr><th class="p-3">#</th><th class="p-3">Client</th><th class="p-3">Email</th><th class="p-3">Tél</th><th class="p-3">Profil</th></tr></thead>
          <tbody>@for (c of cRes.value()??[]; track c.id) { <tr class="border-t"><td class="p-3">{{ c.id }}</td><td class="p-3 font-bold">{{ c.prenom }} {{ c.nom }}</td><td class="p-3">{{ c.email }}</td><td class="p-3">{{ c.telephone }}</td><td class="p-3 uppercase text-brand-500">{{ c.type }}</td></tr> }</tbody>
        </table>
      }
      @if (tab()==='m') {
        <table class="mt-4 w-full rounded-lg bg-white text-left text-sm shadow-sm">
          <thead class="bg-brand-900 text-white"><tr><th class="p-3">#</th><th class="p-3">Nom</th><th class="p-3">Email</th><th class="p-3">Sujet</th><th class="p-3">Message</th></tr></thead>
          <tbody>@for (m of mRes.value()??[]; track m.id) { <tr class="border-t"><td class="p-3">{{ m.id }}</td><td class="p-3 font-bold">{{ m.nom }}</td><td class="p-3">{{ m.email }}</td><td class="p-3">{{ m.sujet }}</td><td class="p-3">{{ m.message }}</td></tr> }</tbody>
        </table>
      }
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminVoitures {
  private readonly service = inject(VoituresService);
  private readonly http = inject(HttpClient);
  private readonly toast = inject(ToastService);
  protected readonly tab = signal<'v'|'r'|'c'|'m'>('v');
  protected readonly vRes = rxResource({ stream: () => this.service.lister() });
  protected readonly rRes = rxResource({ stream: () => this.http.get<any[]>(`${API_URL}/reservations`) });
  protected readonly cRes = rxResource({ stream: () => this.http.get<any[]>(`${API_URL}/clients`) });
  protected readonly mRes = rxResource({ stream: () => this.http.get<any[]>(`${API_URL}/contact`) });
  protected del(v: Voiture) { if (confirm(`Supprimer ${v.marque} ${v.modele} ?`)) this.service.supprimer(v.id).subscribe(() => { this.toast.succes('Supprimé.'); this.vRes.reload(); }); }
}