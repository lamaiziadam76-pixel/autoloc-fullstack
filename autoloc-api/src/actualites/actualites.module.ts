import { Body, Controller, Get, Injectable, Module, OnModuleInit, Post } from '@nestjs/common';
import { InjectModel, MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Model } from 'mongoose';

@Schema({ timestamps: true })
export class Actualite {
  @Prop({ required: true }) titre: string;
  @Prop({ required: true }) date: string;
  @Prop({ required: true }) resume: string;
}
export const ActualiteSchema = SchemaFactory.createForClass(Actualite);

@Schema({ timestamps: true })
export class MessageContact {
  @Prop({ required: true }) nom: string;
  @Prop({ required: true }) email: string;
  @Prop({ required: true }) sujet: string;
  @Prop({ required: true }) message: string;
}
export const MessageContactSchema = SchemaFactory.createForClass(MessageContact);

@Injectable()
export class ActualitesService implements OnModuleInit {
  constructor(
    @InjectModel(Actualite.name) private readonly actuModel: Model<HydratedDocument<Actualite>>,
    @InjectModel(MessageContact.name) private readonly contactModel: Model<HydratedDocument<MessageContact>>,
  ) {}
  async onModuleInit() {
    if ((await this.actuModel.countDocuments()) === 0) {
      await this.actuModel.insertMany([
        { titre: 'Offre Week-end : -20% sur les SUV', date: '2026-12-10', resume: 'Profitez de nos tarifs réduits partout au Maroc.' },
        { titre: 'Nouvelle flotte 100% électrique', date: '2026-12-02', resume: 'Découvrez nos modèles silencieux à Casablanca.' },
      ]);
    }
  }
  listerActus() { return this.actuModel.find().sort({ _id: -1 }).lean(); }
  listerContacts() { return this.contactModel.find().sort({ _id: -1 }).lean(); }
  async envoyerContact(d: any) {
    await this.contactModel.create(d);
    return { message: 'Votre message a bien été enregistré !' };
  }
}

@Controller()
export class ActualitesController {
  constructor(private readonly service: ActualitesService) {}
  @Get('actualites') actus() { return this.service.listerActus(); }
  @Get('contact') contacts() { return this.service.listerContacts(); }
  @Post('contact') creerContact(@Body() body: any) { return this.service.envoyerContact(body); }
}

@Module({
  imports: [MongooseModule.forFeature([{ name: Actualite.name, schema: ActualiteSchema }, { name: MessageContact.name, schema: MessageContactSchema }])],
  controllers: [ActualitesController],
  providers: [ActualitesService],
})
export class ActualitesModule {}