import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
@Entity('voitures')
export class Voiture {
  @PrimaryGeneratedColumn() id: number;
  @Column() marque: string;
  @Column() modele: string;
  @Column() categorie: string;
  @Column('int') prixJour: number;
  @Column({ default: true }) dispo: boolean;
  @Column() image: string;
}