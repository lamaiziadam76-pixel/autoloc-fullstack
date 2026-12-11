import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ActualitesModule } from './actualites/actualites.module';
import { AuthModule, Client, Reservation } from './auth/auth.module';
import { Voiture } from './voitures/voiture.entity';
import { VoituresModule } from './voitures/voitures.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'autoloc',
      password: 'autoloc_secret',
      database: 'autoloc_db',
      entities: [Voiture, Client, Reservation],
      synchronize: true,
    }),
    MongooseModule.forRoot('mongodb://localhost:27017/autoloc_nosql'),
    VoituresModule,
    ActualitesModule,
    AuthModule,
  ],
})
export class AppModule {}