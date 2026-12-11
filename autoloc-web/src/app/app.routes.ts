import { Routes } from '@angular/router';
import { Accueil } from './pages/accueil/accueil';
export const routes: Routes = [
  { path: '', component: Accueil, title: 'AutoLoc Maroc — Accueil' },
  { path: 'catalogue', title: 'Nos Voitures', loadComponent: () => import('./voitures/liste-voitures/liste-voitures').then((m) => m.ListeVoitures) },
  { path: 'catalogue/:id', title: 'Fiche Véhicule', loadComponent: () => import('./voitures/fiche-voiture/fiche-voiture').then((m) => m.FicheVoiture) },
  { path: 'actualites', title: 'Promos & Actus', loadComponent: () => import('./pages/actualites/actualites').then((m) => m.Actualites) },
  { path: 'inscription', title: 'Inscription', loadComponent: () => import('./membres/inscription/inscription').then((m) => m.Inscription) },
  { path: 'contact', title: 'Contact', loadComponent: () => import('./contact/contact/contact').then((m) => m.Contact) },
  { path: 'admin/voitures', loadChildren: () => import('./admin/admin.routes').then((m) => m.ADMIN_ROUTES) },
  { path: '**', redirectTo: '' },
];