import { createServer } from 'node:http';
const voitures = [
  { id: 1, marque: 'Dacia', modele: 'Sandero Stepway', categorie: 'Citadine', prixJour: 250, dispo: true, image: '/images/voiture1.jpg' },
  { id: 2, marque: 'Peugeot', modele: '208 GT', categorie: 'Citadine', prixJour: 320, dispo: false, image: '/images/voiture2.jpg' },
  { id: 3, marque: 'Hyundai', modele: 'Tucson', categorie: 'SUV', prixJour: 550, dispo: true, image: '/images/voiture3.jpg' },
  { id: 4, marque: 'Volkswagen', modele: 'Touareg', categorie: 'SUV', prixJour: 850, dispo: true, image: '/images/voiture4.jpg' },
  { id: 5, marque: 'Mercedes-Benz', modele: 'Classe C', categorie: 'Berline', prixJour: 900, dispo: false, image: '/images/voiture5.jpg' },
  { id: 6, marque: 'Tesla', modele: 'Model 3', categorie: 'Électrique', prixJour: 750, dispo: true, image: '/images/voiture6.jpg' },
];
let nextId = 7;
const clients = [{ id: 1, nom: 'Alami', prenom: 'Sara', email: 'client@autoloc.ma', telephone: '0661234567', type: 'particulier', date: '2026-12-10' }];
const contacts = [{ id: 1, nom: 'Karim Benali', email: 'karim@gmail.com', sujet: 'Devis', message: 'Tarif pour 7 jours à Marrakech ?', date: '2026-12-11' }];
const reservations = [{ id: 1, voiture: 'Dacia Sandero Stepway', prixJour: 250, date: '2026-12-11', statut: 'Confirmée' }];
const actualites = [
  { id: 1, titre: 'Offre Week-end : -20% sur les SUV', date: '2026-12-10', resume: 'Profitez de nos tarifs réduits partout au Maroc.' },
  { id: 2, titre: 'Nouvelle flotte 100% électrique', date: '2026-12-02', resume: 'Découvrez nos modèles silencieux à Casablanca.' },
];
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
      return send(res, 200, voitures.filter((v) => (!cat || v.categorie === cat) && (!q || `${v.marque} ${v.modele}`.toLowerCase().includes(q))));
    }
    if (req.method === 'POST') { const v = { ...(await body(req)), id: nextId++ }; voitures.push(v); return send(res, 201, v); }
    const v = voitures.find((x) => x.id === Number(id));
    if (!v) return send(res, 404, { message: 'Introuvable' });
    if (req.method === 'GET') return send(res, 200, v);
    if (req.method === 'PUT') return send(res, 200, Object.assign(v, await body(req), { id: v.id }));
    if (req.method === 'DELETE') { voitures.splice(voitures.indexOf(v), 1); return send(res, 204); }
  }
  if (resName === 'actualites') return send(res, 200, actualites);
  if (resName === 'clients') return send(res, 200, clients);
  if (resName === 'reservations') {
    if (req.method === 'GET') return send(res, 200, reservations);
    if (req.method === 'POST') { const d = await body(req); const r = { id: reservations.length + 1, voiture: d.voiture, prixJour: d.prixJour, date: new Date().toLocaleDateString('fr-FR'), statut: 'En attente' }; reservations.unshift(r); return send(res, 201, r); }
  }
  if (resName === 'auth' && id === 'email-existe') return send(res, 200, { existe: clients.some((c) => c.email.toLowerCase() === (url.searchParams.get('email') ?? '').toLowerCase()) });
  if (resName === 'auth' && id === 'inscription' && req.method === 'POST') {
    const d = await body(req);
    if (clients.some((c) => c.email.toLowerCase() === String(d.email).toLowerCase())) return send(res, 409, { message: 'Email déjà utilisé.' });
    clients.unshift({ id: clients.length + 1, nom: d.nom, prenom: d.prenom, email: d.email, telephone: d.telephone || '-', type: d.type, date: new Date().toISOString().slice(0, 10) });
    return send(res, 201, { message: `Bienvenue ${d.prenom} ${d.nom} !` });
  }
  if (resName === 'contact') {
    if (req.method === 'GET') return send(res, 200, contacts);
    if (req.method === 'POST') { const d = await body(req); contacts.unshift({ id: contacts.length + 1, ...d, date: new Date().toISOString().slice(0, 10) }); return send(res, 201, { message: 'Message envoyé !' }); }
  }
  send(res, 404, { message: 'Route inconnue' });
}).listen(3000, () => console.log('API AutoLoc OK : http://localhost:3000/api/voitures'));