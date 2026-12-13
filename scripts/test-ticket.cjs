// Test de reproduction : telecharge le ticket JPG dans un vrai Chrome et analyse les pixels.
const { PrismaClient } = require('@prisma/client');

async function main() {
  const prisma = new PrismaClient();
  const commande = await prisma.commande.findFirst({ orderBy: { createdAt: 'desc' } });
  await prisma.$disconnect();
  if (!commande) {
    console.log('aucune commande en base');
    process.exit(1);
  }
  console.log('commande test :', commande.numero);

  const puppeteer = require('puppeteer');
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 900 });

  const url = `http://localhost:3000/commande/confirmation/${commande.numero}?cle=${commande.qrToken}`;
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForSelector('img', { timeout: 90000 });
  await new Promise((resolve) => setTimeout(resolve, 3000));
  console.log('page chargee');

  // Intercepte le telechargement en court-circuitant le clic du lien :
  // on execute la meme logique que le composant et on recupere le dataURL.
  const resultat = await page.evaluate(async () => {
    const bouton = [...document.querySelectorAll('button')].find((b) => b.textContent.includes('JPG'));
    if (!bouton) return { erreur: 'bouton introuvable' };
    // Espionne le clic sur <a download>
    let dataUrl = '';
    const clicOriginal = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function capture() {
      dataUrl = this.href;
      HTMLAnchorElement.prototype.click = clicOriginal;
    };
    bouton.click();
    await new Promise((resolve) => setTimeout(resolve, 2500));
    if (!dataUrl.startsWith('data:image/jpeg')) return { erreur: `pas de jpeg capture (${dataUrl.slice(0, 40)})` };
    return { dataUrl };
  });

  if (resultat.erreur) {
    console.log('ECHEC :', resultat.erreur);
    await browser.close();
    process.exit(1);
  }

  // Analyse les pixels du JPEG dans le navigateur.
  const analyse = await page.evaluate(async (dataUrl) => {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = dataUrl;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const echantillons = [
      ['coin haut gauche', 20, 20],
      ['bandeau centre', Math.floor(img.width / 2), 60],
      ['centre blanc', Math.floor(img.width / 2), Math.floor(img.height / 2)],
      ['bas blanc', 100, img.height - 150]
    ];
    return {
      largeur: img.width,
      hauteur: img.height,
      pixels: echantillons.map(([nom, x, y]) => {
        const d = ctx.getImageData(x, y, 1, 1).data;
        return `${nom}: rgb(${d[0]},${d[1]},${d[2]})`;
      })
    };
  }, resultat.dataUrl);

  console.log('dimensions:', analyse.largeur, 'x', analyse.hauteur);
  analyse.pixels.forEach((p) => console.log(' ', p));

  // Sauvegarde le fichier pour inspection visuelle.
  const base64 = resultat.dataUrl.split(',')[1];
  require('fs').writeFileSync('D:/PROJETPERSO/boutique-en-ligne-caisse/test-ticket.jpg', Buffer.from(base64, 'base64'));
  console.log('fichier sauvegarde : test-ticket.jpg');

  await browser.close();
}

main().catch((error) => {
  console.error('erreur test :', error.message);
  process.exit(1);
});

