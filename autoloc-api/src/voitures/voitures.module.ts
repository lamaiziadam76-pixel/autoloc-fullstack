import { Body, Controller, Delete, Get, HttpCode, Injectable, Module, NotFoundException, OnModuleInit, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Voiture } from './voiture.entity';

@Injectable()
export class VoituresService implements OnModuleInit {
  constructor(@InjectRepository(Voiture) private readonly repo: Repository<Voiture>) {}
  async onModuleInit() {
    if ((await this.repo.count()) === 0) {
      await this.repo.save([
        { marque: 'Dacia', modele: 'Sandero Stepway', categorie: 'Citadine', prixJour: 250, dispo: true, image: '/images/voiture1.jpg' },
        { marque: 'Peugeot', modele: '208 GT', categorie: 'Citadine', prixJour: 320, dispo: false, image: '/images/voiture2.jpg' },
        { marque: 'Hyundai', modele: 'Tucson', categorie: 'SUV', prixJour: 550, dispo: true, image: '/images/voiture3.jpg' },
        { marque: 'Volkswagen', modele: 'Touareg', categorie: 'SUV', prixJour: 850, dispo: true, image: '/images/voiture4.jpg' },
        { marque: 'Mercedes-Benz', modele: 'Classe C', categorie: 'Berline', prixJour: 900, dispo: false, image: '/images/voiture5.jpg' },
        { marque: 'Tesla', modele: 'Model 3', categorie: 'Électrique', prixJour: 750, dispo: true, image: '/images/voiture6.jpg' },
      ]);
    }
  }
  lister(categorie?: string, q?: string) {
    const qb = this.repo.createQueryBuilder('v');
    if (categorie) qb.andWhere('v.categorie = :categorie', { categorie });
    if (q) qb.andWhere('(LOWER(v.marque) LIKE :q OR LOWER(v.modele) LIKE :q)', { q: `%${q.toLowerCase()}%` });
    return qb.orderBy('v.id', 'ASC').getMany();
  }
  async obtenir(id: number) {
    const v = await this.repo.findOneBy({ id });
    if (!v) throw new NotFoundException('Véhicule introuvable');
    return v;
  }
  creer(d: Partial<Voiture>) { return this.repo.save(this.repo.create(d)); }
  async modifier(id: number, d: Partial<Voiture>) { const v = await this.obtenir(id); Object.assign(v, d); return this.repo.save(v); }
  async supprimer(id: number) { await this.repo.remove(await this.obtenir(id)); }
}

@Controller('voitures')
export class VoituresController {
  constructor(private readonly service: VoituresService) {}
  @Get() lister(@Query('categorie') c?: string, @Query('q') q?: string) { return this.service.lister(c, q); }
  @Get(':id') obtenir(@Param('id', ParseIntPipe) id: number) { return this.service.obtenir(id); }
  @Post() creer(@Body() body: any) { return this.service.creer(body); }
  @Put(':id') modifier(@Param('id', ParseIntPipe) id: number, @Body() body: any) { return this.service.modifier(id, body); }
  @Delete(':id') @HttpCode(204) supprimer(@Param('id', ParseIntPipe) id: number) { return this.service.supprimer(id); }
}

@Module({ imports: [TypeOrmModule.forFeature([Voiture])], controllers: [VoituresController], providers: [VoituresService] })
export class VoituresModule {}