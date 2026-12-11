export interface Voiture { id: number; modele: string; marque: string; categorie: string; prixJour: number; dispo: boolean; image: string; }
export type VoitureEntree = Omit<Voiture, 'id'>;