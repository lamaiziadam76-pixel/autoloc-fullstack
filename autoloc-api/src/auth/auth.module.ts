import { Body, ConflictException, Controller, Get, Injectable, Module, Post, Query, UnauthorizedException } from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Column, CreateDateColumn, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn, Repository } from 'typeorm';
import { Voiture } from '../voitures/voiture.entity';

@Entity('clients')
export class Client {
  @PrimaryGeneratedColumn() id: number;
  @Column() nom: string;
  @Column() prenom: string;
  @Column({ unique: true }) email: string;
  @Column({ nullable: true }) telephone: string;
  @Column({ default: 'particulier' }) type: string;
  @Column({ default: 'CLIENT' }) role: string;
  @Column() motDePasseHash: string;
  @OneToMany(() => Reservation, (r) => r.client) reservations: Reservation[];
}

@Entity('reservations')
export class Reservation {
  @PrimaryGeneratedColumn() id: number;
  @ManyToOne(() => Client, (c) => c.reservations, { nullable: true }) client: Client;
  @ManyToOne(() => Voiture, { eager: true, nullable: true }) voitureObj: Voiture;
  @Column() voiture: string;
  @Column('int') prixJour: number;
  @Column({ default: 'Confirmée' }) statut: string;
  @CreateDateColumn() date: Date;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Client) private readonly clients: Repository<Client>,
    @InjectRepository(Reservation) private readonly reservations: Repository<Reservation>,
    private readonly jwt: JwtService,
  ) {}
  async emailExiste(email: string) { return { existe: Boolean(await this.clients.findOneBy({ email: email.toLowerCase() })) }; }
  async inscrire(d: any) {
    const email = String(d.email).toLowerCase();
    if (await this.clients.findOneBy({ email })) throw new ConflictException('Email déjà utilisé.');
    const motDePasseHash = await bcrypt.hash(d.motDePasse, 10);
    const client = await this.clients.save(this.clients.create({ ...d, email, motDePasseHash }));
    return { message: `Bienvenue chez AutoLoc, ${client.prenom} ${client.nom} !`, token: await this.jwt.signAsync({ sub: client.id, email: client.email, role: client.role }) };
  }
  async login(email: string, mdp: string) {
    const c = await this.clients.findOneBy({ email: email.toLowerCase() });
    if (!c || !(await bcrypt.compare(mdp, c.motDePasseHash))) throw new UnauthorizedException('Identifiants invalides');
    return { token: await this.jwt.signAsync({ sub: c.id, email: c.email, role: c.role }) };
  }
  listerClients() { return this.clients.find({ order: { id: 'DESC' } }); }
  listerReservations() { return this.reservations.find({ order: { id: 'DESC' } }); }
  reserver(d: any) { return this.reservations.save(this.reservations.create({ voiture: d.voiture, prixJour: d.prixJour })); }
}

@Controller()
export class AuthController {
  constructor(private readonly s: AuthService) {}
  @Get('auth/email-existe') existe(@Query('email') e = '') { return this.s.emailExiste(e); }
  @Post('auth/inscription') inscrire(@Body() b: any) { return this.s.inscrire(b); }
  @Post('auth/login') login(@Body() b: any) { return this.s.login(b.email, b.motDePasse); }
  @Get('clients') clients() { return this.s.listerClients(); }
  @Get('reservations') reservations() { return this.s.listerReservations(); }
  @Post('reservations') reserver(@Body() b: any) { return this.s.reserver(b); }
}

@Module({
  imports: [TypeOrmModule.forFeature([Client, Reservation, Voiture]), JwtModule.register({ secret: 'autoloc_jwt_2026', signOptions: { expiresIn: '2h' } })],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}