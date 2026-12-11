import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = join(__dirname, 'data.json');

const initialData = {
  nextId: 7,
  voitures: [
    { id: 1, marque: 'Dacia', modele: 'Sandero Stepway', categorie: 'Citadine', prixJour: 250, dispo: true, image: '/images/voiture1.jpg' },
    { id: 2, marque: 'Peugeot', modele: '208 GT', categorie: 'Citadine', prixJour: 320, dispo: false, image: '/images/voiture2.jpg' },
    { id: 3, marque: 'Hyundai', modele: 'Tucson', categorie: 'SUV', prixJour: 550, dispo: true, image: '/images/voiture3.jpg' },
    { id: 4, marque: 'Volkswagen', modele: 'Touareg', categorie: 'SUV', prixJour: 850, dispo: true, image: '/images/voiture4.jpg' },
    { id: 5, marque: 'Mercedes-Benz', modele: 'Classe C', categorie: 'Berline', prixJour: 900, dispo: false, image: '/images/voiture5.jpg' },
    { id: 6, marque: 'Tesla', modele: 'Model 3', categorie: 'Électrique', prixJour: 750, dispo: true, image: '/images/voiture6.jpg' },
  ],
  clients: [
    { id: 1, nom: 'Alami', prenom: 'Sara', email: 'client@autoloc.ma', telephone: '0661234567', type: 'particulier', date: '2026-12-10' },
  ],
  contacts: [
    { id: 1, nom: 'Karim Benali', email: 'karim@gmail.com', sujet: 'Devis', message: 'Tarif pour 7 jours à Marrakech ?', date: '2026-12-11' },
  ],
  reservations: [
    { id: 1, voiture: 'Dacia Sandero Stepway', prixJour: 250, date: '2026-12-11', statut: 'Confirmée' },
  ],
  actualites: [
    { id: 1, titre: 'Offre Week-end : -20% sur les SUV', date: '2026-12-10', resume: 'Profitez de nos tarifs réduits partout au Maroc.' },
    { id: 2, titre: 'Nouvelle flotte 100% électrique', date: '2026-12-02', resume: 'Découvrez nos modèles silencieux à Casablanca.' },
  ],
};

function loadDb() {
  if (!existsSync(dbPath)) {
    writeFileSync(dbPath, JSON.stringify(initialData, null, 2), 'utf8');
    return structuredClone(initialData);
  }
  try {
    return { ...structuredClone(initialData), ...JSON.parse(readFileSync(dbPath, 'utf8')) };
  } catch {
    return structuredClone(initialData);
  }
}

const db = loadDb();
function saveDb() {
  mkdirSync(dirname(dbPath), { recursive: true });
  writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8');
}

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
const send = (res, s, d) => { res.writeHead(s, { 'Content-Type': 'application/json; charset=utf-8', ...CORS }); res.end(d === undefined ? undefined : JSON.stringify(d)); };
const body = (req) => new Promise((r) => { let b = ''; req.on('data', (c) => b += c); req.on('end', () => r(b ? JSON.parse(b) : {})); });

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const [, api, resName, id] = url.pathname.split('/');
  if (req.method === 'OPTIONS') return send(res, 204);
  if (api !== 'api') return send(res, 404, { message: 'Introuvable' });

  if (resName === 'voitures') {
    if (req.method === 'GET' && !id) {
      const cat = url.searchParams.get('categorie'), q = (url.searchParams.get('q') ?? '').toLowerCase();
      return send(res, 200, db.voitures.filter((v) => (!cat || v.categorie === cat) && (!q || `${v.marque} ${v.modele}`.toLowerCase().includes(q))));
    }
    if (req.method === 'POST') {
      const v = { ...(await body(req)), id: db.nextId++ };
      db.voitures.push(v);
      saveDb();
      return send(res, 201, v);
    }
    const v = db.voitures.find((x) => x.id === Number(id));
    if (!v) return send(res, 404, { message: 'Introuvable' });
    if (req.method === 'GET') return send(res, 200, v);
    if (req.method === 'PUT') { Object.assign(v, await body(req), { id: v.id }); saveDb(); return send(res, 200, v); }
    if (req.method === 'DELETE') { db.voitures.splice(db.voitures.indexOf(v), 1); saveDb(); return send(res, 204); }
  }

  if (resName === 'actualites') return send(res, 200, db.actualites);
  if (resName === 'clients') return send(res, 200, db.clients);

  if (resName === 'reservations') {
    if (req.method === 'GET' && !id) return send(res, 200, db.reservations);
    if (req.method === 'POST') {
      const d = await body(req);
      const nextResId = db.reservations.length ? Math.max(...db.reservations.map((x) => x.id)) + 1 : 1;
      const r = {
        id: nextResId,
        voiture: d.voiture,
        prixJour: d.prixJour,
        client: d.client || 'Client visiteur',
        telephone: d.telephone || '-',
        date: new Date().toISOString().slice(0, 10),
        statut: 'En attente',
      };
      db.reservations.unshift(r);
      saveDb();
      return send(res, 201, r);
    }
    const r = db.reservations.find((x) => x.id === Number(id));
    if (!r) return send(res, 404, { message: 'Réservation introuvable' });
    if (req.method === 'PUT') { Object.assign(r, await body(req), { id: r.id }); saveDb(); return send(res, 200, r); }
    if (req.method === 'DELETE') { db.reservations.splice(db.reservations.indexOf(r), 1); saveDb(); return send(res, 204); }
  }

  if (resName === 'auth' && id === 'email-existe') return send(res, 200, { existe: db.clients.some((c) => c.email.toLowerCase() === (url.searchParams.get('email') ?? '').toLowerCase()) });
  if (resName === 'auth' && id === 'inscription' && req.method === 'POST') {
    const d = await body(req);
    if (db.clients.some((c) => c.email.toLowerCase() === String(d.email).toLowerCase())) return send(res, 409, { message: 'Email déjà utilisé.' });
    const nextClientId = db.clients.length ? Math.max(...db.clients.map((x) => x.id)) + 1 : 1;
    db.clients.unshift({ id: nextClientId, nom: d.nom, prenom: d.prenom, email: d.email, telephone: d.telephone || '-', type: d.type, date: new Date().toISOString().slice(0, 10) });
    saveDb();
    return send(res, 201, { message: `Bienvenue ${d.prenom} ${d.nom} !` });
  }

  if (resName === 'contact') {
    if (req.method === 'GET') return send(res, 200, db.contacts);
    if (req.method === 'POST') {
      const d = await body(req);
      const nextContactId = db.contacts.length ? Math.max(...db.contacts.map((x) => x.id)) + 1 : 1;
      db.contacts.unshift({ id: nextContactId, ...d, date: new Date().toISOString().slice(0, 10) });
      saveDb();
      return send(res, 201, { message: 'Message envoyé !' });
    }
  }

  send(res, 404, { message: 'Route inconnue' });
}).listen(3000, () => console.log('API AutoLoc OK : http://localhost:3000/api/voitures'));