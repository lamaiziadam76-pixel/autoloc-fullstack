import { Routes } from '@angular/router';
import { AdminVoitures } from './admin-voitures/admin-voitures';
import { FormulaireVoiture } from './formulaire-voiture/formulaire-voiture';
export const ADMIN_ROUTES: Routes = [
  { path: '', component: AdminVoitures, title: 'Admin — Véhicules' },
  { path: 'nouveau', component: FormulaireVoiture, title: 'Nouveau véhicule' },
  { path: ':id/modifier', component: FormulaireVoiture, title: 'Modifier véhicule' },
];