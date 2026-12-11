import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ValidationErrors } from '@angular/forms';
const MESSAGES: Record<string, (d: any) => string> = {
  required: () => 'Ce champ est obligatoire.',
  minlength: (d) => `Minimum ${d.requiredLength} caractères.`,
  maxlength: (d) => `Maximum ${d.requiredLength} caractères.`,
  majuscule: () => 'Le prénom doit commencer par une majuscule.',
  emailFormat: () => 'Adresse email invalide.',
  emailPris: () => 'Cette adresse email est déjà utilisée.',
  telephone: () => 'Numéro marocain invalide (ex: 0612345678).',
  confirmation: () => 'Les mots de passe ne correspondent pas.',
};
@Component({
  selector: 'app-erreur-champ',
  template: `@if (message(); as m) { <p class="mt-1 text-sm text-red-600">{{ m }}</p> }`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErreurChamp {
  readonly erreurs = input<ValidationErrors | null>(null);
  readonly visible = input(false);
  protected readonly message = computed(() => {
    const e = this.erreurs();
    if (!this.visible() || !e) return null;
    const cle = Object.keys(e)[0];
    return (MESSAGES[cle] ?? (() => 'Valeur invalide.'))(e[cle]);
  });
}