import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastService } from '../../core/toast.service';
import { emailDisponible, emailFormat, motsDePasseIdentiques, prenomMajuscule, telephoneMaroc } from '../../core/validateurs';
import { ErreurChamp } from '../../shared/erreur-champ/erreur-champ';
import { MembresService } from '../membres.service';
@Component({
  selector: 'app-inscription',
  imports: [ReactiveFormsModule, ErreurChamp],
  template: `
    <section class="mx-auto my-10 max-w-xl rounded-xl bg-white p-6 shadow-lg md:p-10">
      <h1 class="mb-6 text-3xl font-bold text-brand-900">Créer un compte client</h1>
      <form [formGroup]="form" (ngSubmit)="soumettre()" novalidate class="space-y-4">
        <div class="grid gap-4 md:grid-cols-2">
          <div><input formControlName="nom" placeholder="Nom *" class="w-full rounded-lg border-2 px-3 py-2" [class]="bordure(form.controls.nom)" /><app-erreur-champ [erreurs]="form.controls.nom.errors" [visible]="visible(form.controls.nom)" /></div>
          <div><input formControlName="prenom" placeholder="Prénom *" class="w-full rounded-lg border-2 px-3 py-2" [class]="bordure(form.controls.prenom)" /><app-erreur-champ [erreurs]="form.controls.prenom.errors" [visible]="visible(form.controls.prenom)" /></div>
        </div>
        <div>
          <input type="email" formControlName="email" placeholder="Email *" class="w-full rounded-lg border-2 px-3 py-2" [class]="bordure(form.controls.email)" />
          @if (form.controls.email.pending) { <p class="text-sm text-amber-600">Vérification...</p> }
          <app-erreur-champ [erreurs]="form.controls.email.errors" [visible]="visible(form.controls.email)" />
        </div>
        <div><input type="tel" formControlName="telephone" placeholder="Téléphone Maroc (06...)" class="w-full rounded-lg border-2 px-3 py-2" [class]="bordure(form.controls.telephone)" /><app-erreur-champ [erreurs]="form.controls.telephone.errors" [visible]="visible(form.controls.telephone)" /></div>
        <div>
          <select formControlName="type" class="w-full rounded-lg border-2 px-3 py-2" [class]="bordure(form.controls.type)">
            <option value="">-- Profil conducteur * --</option><option value="particulier">Particulier</option><option value="entreprise">Entreprise</option>
          </select>
          <app-erreur-champ [erreurs]="form.controls.type.errors" [visible]="visible(form.controls.type)" />
        </div>
        <div>
          <input type="password" formControlName="motDePasse" placeholder="Mot de passe (8+ car.) *" class="w-full rounded-lg border-2 px-3 py-2" [class]="bordure(form.controls.motDePasse)" />
          <div class="mt-2 h-2 overflow-hidden rounded bg-slate-200"><div class="h-full transition-all" [class]="force().couleur" [style.width.%]="force().score * 25"></div></div>
          <app-erreur-champ [erreurs]="form.controls.motDePasse.errors" [visible]="visible(form.controls.motDePasse)" />
        </div>
        <div><input type="password" formControlName="confirmation" placeholder="Confirmer mot de passe *" class="w-full rounded-lg border-2 px-3 py-2" [class]="bordure(form.controls.confirmation)" /><app-erreur-champ [erreurs]="form.errors" [visible]="visible(form.controls.confirmation)" /></div>
        <label class="flex items-center gap-2"><input type="checkbox" formControlName="cgu" /> J'accepte les CGU *</label>
        <button type="submit" [disabled]="envoi() || statut() === 'PENDING'" class="w-full rounded-lg bg-brand-900 py-3 font-semibold text-white hover:bg-brand-500">{{ envoi() ? 'Création...' : "S'inscrire" }}</button>
      </form>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Inscription {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(MembresService);
  private readonly toast = inject(ToastService);
  protected readonly form = this.fb.group({
    nom: ['', [Validators.required, Validators.minLength(2)]],
    prenom: ['', [Validators.required, Validators.minLength(2), prenomMajuscule]],
    email: ['', { validators: [Validators.required, emailFormat], asyncValidators: [emailDisponible(this.service)], updateOn: 'blur' }],
    telephone: ['', [telephoneMaroc]],
    type: ['', [Validators.required]],
    motDePasse: ['', [Validators.required, Validators.minLength(8)]],
    confirmation: ['', [Validators.required]],
    cgu: [false, [Validators.requiredTrue]],
  }, { validators: [motsDePasseIdentiques] });
  protected readonly envoi = signal(false);
  protected readonly statut = toSignal(this.form.statusChanges, { initialValue: this.form.status });
  private readonly mdp = toSignal(this.form.controls.motDePasse.valueChanges, { initialValue: '' });
  protected readonly force = computed(() => {
    const v = this.mdp();
    const s = [v.length >= 8, /[A-Z]/.test(v), /[0-9]/.test(v), /[^A-Za-z0-9]/.test(v)].filter(Boolean).length;
    const c = ['bg-slate-200', 'bg-red-500', 'bg-amber-400', 'bg-sky-500', 'bg-green-500'];
    return { score: v ? s : 0, couleur: c[v ? s : 0] };
  });
  protected bordure(c: AbstractControl): string { return c.pending ? 'border-amber-400' : !(c.touched || c.dirty) ? 'border-slate-300' : c.invalid ? 'border-red-500' : 'border-green-600'; }
  protected visible(c: AbstractControl): boolean { return c.touched || c.dirty; }
  protected soumettre(): void {
    if (this.form.invalid || this.form.pending) { this.form.markAllAsTouched(); return; }
    const { confirmation, ...donnees } = this.form.getRawValue();
    this.envoi.set(true);
    this.service.inscrire(donnees).subscribe({
      next: (r) => { this.toast.succes(r.message); this.form.reset(); this.envoi.set(false); },
      error: (e: HttpErrorResponse) => { this.envoi.set(false); if (e.status === 409) this.form.controls.email.setErrors({ emailPris: true }); else this.toast.erreur('Erreur serveur.'); },
    });
  }
}