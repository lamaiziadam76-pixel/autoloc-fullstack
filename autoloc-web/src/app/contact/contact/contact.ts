import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastService } from '../../core/toast.service';
import { emailFormat } from '../../core/validateurs';
import { ErreurChamp } from '../../shared/erreur-champ/erreur-champ';
import { ContactService } from '../contact.service';
@Component({
  selector: 'app-contact',
  imports: [ReactiveFormsModule, ErreurChamp],
  template: `
    <section class="mx-auto my-10 max-w-xl rounded-xl bg-white p-6 shadow-lg md:p-10">
      <h1 class="mb-6 text-3xl font-bold text-brand-900">Contactez AutoLoc</h1>
      <form [formGroup]="form" (ngSubmit)="envoyer()" novalidate class="space-y-4">
        <input formControlName="nom" placeholder="Nom complet *" class="w-full rounded-lg border-2 border-slate-300 px-3 py-2" />
        <input type="email" formControlName="email" placeholder="Email *" class="w-full rounded-lg border-2 border-slate-300 px-3 py-2" />
        <select formControlName="sujet" class="w-full rounded-lg border-2 border-slate-300 px-3 py-2">
          <option value="">-- Sujet * --</option><option value="Devis">Demande de devis</option><option value="Reservation">Réservation</option><option value="Autre">Autre</option>
        </select>
        <textarea rows="5" formControlName="message" placeholder="Votre message *" class="w-full rounded-lg border-2 border-slate-300 px-3 py-2"></textarea>
        <div class="flex justify-between text-sm">
          <app-erreur-champ [erreurs]="form.controls.message.errors" [visible]="form.controls.message.touched" />
          <span [class]="restants() < 0 ? 'text-red-600' : 'text-slate-500'">{{ restants() }} car. restants</span>
        </div>
        <button type="submit" [disabled]="envoi()" class="w-full rounded-lg bg-brand-500 py-3 font-bold text-white">Envoyer</button>
      </form>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Contact {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly api = inject(ContactService);
  private readonly toast = inject(ToastService);
  protected readonly envoi = signal(false);
  protected readonly form = this.fb.group({
    nom: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, emailFormat]],
    sujet: ['', [Validators.required]],
    message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
  });
  private readonly texte = toSignal(this.form.controls.message.valueChanges, { initialValue: '' });
  protected readonly restants = computed(() => 500 - this.texte().length);
  protected envoyer(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.envoi.set(true);
    this.api.envoyer(this.form.getRawValue()).subscribe({
      next: (r) => { this.toast.succes(r.message); this.form.reset(); this.envoi.set(false); },
      error: () => { this.toast.erreur('Erreur d’envoi.'); this.envoi.set(false); },
    });
  }
}