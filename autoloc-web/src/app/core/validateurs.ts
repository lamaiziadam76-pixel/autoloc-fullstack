import { AbstractControl, AsyncValidatorFn, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Observable, map, of, switchMap, timer } from 'rxjs';
const texte = (c: AbstractControl): string => String(c.value ?? '').trim();
export const prenomMajuscule: ValidatorFn = (c) => texte(c) === '' || /^\p{Lu}/u.test(texte(c)) ? null : { majuscule: true };
export const emailFormat: ValidatorFn = (c) => texte(c) === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texte(c)) ? null : { emailFormat: true };
export const telephoneMaroc: ValidatorFn = (c) => {
  const brut = texte(c).replace(/[\s.-]/g, '');
  return brut === '' || /^(\+212|0)[5-7]\d{8}$/.test(brut) ? null : { telephone: true };
};
export const motsDePasseIdentiques: ValidatorFn = (g: AbstractControl): ValidationErrors | null => g.get('motDePasse')?.value === g.get('confirmation')?.value ? null : { confirmation: true };
export function emailDisponible(api: { emailExiste(email: string): Observable<boolean> }): AsyncValidatorFn {
  return (c) => texte(c) === '' ? of(null) : timer(400).pipe(switchMap(() => api.emailExiste(texte(c))), map((e) => (e ? { emailPris: true } : null)));
}