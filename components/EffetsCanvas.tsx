'use client';

import { useEffect, useRef } from 'react';
import type { EffetType } from '@/lib/themes';

type Props = { effet: EffetType; principale: string; accent: string; quantite: number; vitesse: number; opacite: number };
type Dessin = (ctx: CanvasRenderingContext2D, t: number) => void;
type Scene = (ctx: CanvasRenderingContext2D, dt: number, temps: number, largeur: number, hauteur: number) => void;
type Reglage = { sprites: HTMLCanvasElement[]; taille: [number, number]; mode: 'chute' | 'traverse'; rotation: boolean; flip?: boolean };

const T = 48;
const TOUR = Math.PI * 2;
const alea = (min: number, max: number) => min + Math.random() * (max - min);

function sprite(dessin: Dessin) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = T * 2;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.scale(2, 2);
    dessin(ctx, T);
  }
  return canvas;
}

function rgba(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

function clair(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255 > 0.6;
}

const boule = (accent: string): Dessin => (ctx, t) => {
  const g = ctx.createRadialGradient(t * 0.4, t * 0.36, t * 0.05, t / 2, t / 2, t / 2);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(1, '#DCE8F6');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(t / 2, t / 2, t / 2 - 3, 0, TOUR);
  ctx.fill();
  ctx.strokeStyle = rgba(accent, 0.65);
  ctx.lineWidth = 3;
  ctx.stroke();
};

const coeur = (c: string): Dessin => (ctx, t) => {
  const s = t * 0.42;
  ctx.translate(t / 2, t / 2);
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.95);
  ctx.bezierCurveTo(-s * 1.25, s * 0.15, -s * 0.75, -s * 0.95, 0, -s * 0.35);
  ctx.bezierCurveTo(s * 0.75, -s * 0.95, s * 1.25, s * 0.15, 0, s * 0.95);
  ctx.fill();
};

const fleur = (c: string): Dessin => (ctx, t) => {
  ctx.translate(t / 2, t / 2);
  ctx.fillStyle = c;
  for (let i = 0; i < 5; i++) {
    ctx.rotate(TOUR / 5);
    ctx.beginPath();
    ctx.ellipse(0, -t * 0.22, t * 0.13, t * 0.2, 0, 0, TOUR);
    ctx.fill();
  }
  ctx.fillStyle = '#FFE58A';
  ctx.beginPath();
  ctx.arc(0, 0, t * 0.11, 0, TOUR);
  ctx.fill();
};

const oeuf = (c: string, c2: string): Dessin => (ctx, t) => {
  ctx.beginPath();
  ctx.ellipse(t / 2, t * 0.52, t * 0.3, t * 0.42, 0, 0, TOUR);
  ctx.fillStyle = c;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(0, t * 0.4, t, t * 0.09);
  ctx.fillStyle = c2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(t * 0.28 + i * t * 0.15, t * 0.65, t * 0.045, 0, TOUR);
    ctx.fill();
  }
  ctx.restore();
};

const croissant = (c: string): Dessin => (ctx, t) => {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.arc(t / 2, t / 2, t * 0.4, 0, TOUR);
  ctx.fill();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(t * 0.67, t * 0.42, t * 0.34, 0, TOUR);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
};

const mouton: Dessin = (ctx, t) => {
  ctx.fillStyle = '#3B2A1A';
  for (const x of [0.32, 0.43, 0.57, 0.68]) ctx.fillRect(t * x, t * 0.6, t * 0.055, t * 0.2);
  const laine: Array<[number, number]> = [[0.38, 0.47], [0.5, 0.4], [0.62, 0.47], [0.5, 0.55], [0.4, 0.57], [0.62, 0.57], [0.7, 0.5]];
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#CFC4B0';
  for (const [x, y] of laine) {
    ctx.beginPath();
    ctx.arc(t * x, t * y, t * 0.13, 0, TOUR);
    ctx.stroke();
  }
  ctx.fillStyle = '#FFFFFF';
  for (const [x, y] of laine) {
    ctx.beginPath();
    ctx.arc(t * x, t * y, t * 0.13, 0, TOUR);
    ctx.fill();
  }
  ctx.fillStyle = '#3B2A1A';
  ctx.beginPath();
  ctx.ellipse(t * 0.24, t * 0.47, t * 0.09, t * 0.12, -0.3, 0, TOUR);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(t * 0.3, t * 0.37, t * 0.06, t * 0.03, -0.6, 0, TOUR);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(t * 0.21, t * 0.44, t * 0.02, 0, TOUR);
  ctx.fill();
};

const feuille = (c: string): Dessin => (ctx, t) => {
  ctx.translate(t / 2, t / 2);
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.moveTo(0, -t * 0.42);
  ctx.quadraticCurveTo(t * 0.36, 0, 0, t * 0.42);
  ctx.quadraticCurveTo(-t * 0.36, 0, 0, -t * 0.42);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -t * 0.36);
  ctx.lineTo(0, t * 0.46);
  ctx.stroke();
};

const cravate = (c: string): Dessin => (ctx, t) => {
  ctx.translate(t / 2, 0);
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.moveTo(-t * 0.12, t * 0.06);
  ctx.lineTo(t * 0.12, t * 0.06);
  ctx.lineTo(t * 0.07, t * 0.2);
  ctx.lineTo(-t * 0.07, t * 0.2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-t * 0.07, t * 0.2);
  ctx.lineTo(t * 0.07, t * 0.2);
  ctx.lineTo(t * 0.15, t * 0.78);
  ctx.lineTo(0, t * 0.94);
  ctx.lineTo(-t * 0.15, t * 0.78);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = t * 0.04;
  for (let y = 0.25; y < 1; y += 0.16) {
    ctx.beginPath();
    ctx.moveTo(-t * 0.2, t * y);
    ctx.lineTo(t * 0.2, t * (y + 0.12));
    ctx.stroke();
  }
  ctx.restore();
};

const confetti = (c: string): Dessin => (ctx, t) => {
  ctx.fillStyle = c;
  ctx.fillRect(t * 0.22, t * 0.36, t * 0.56, t * 0.28);
  if (clair(c)) {
    ctx.strokeStyle = '#C9CED6';
    ctx.lineWidth = 2;
    ctx.strokeRect(t * 0.22, t * 0.36, t * 0.56, t * 0.28);
  }
};

const crayon = (c: string): Dessin => (ctx, t) => {
  const y = t * 0.42;
  const h = t * 0.16;
  ctx.fillStyle = '#F9A8D4';
  ctx.fillRect(t * 0.06, y, t * 0.1, h);
  ctx.fillStyle = '#9CA3AF';
  ctx.fillRect(t * 0.15, y, t * 0.06, h);
  ctx.fillStyle = c;
  ctx.fillRect(t * 0.21, y, t * 0.55, h);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(t * 0.21, y, t * 0.55, h * 0.3);
  ctx.fillStyle = '#F5D6A8';
  ctx.beginPath();
  ctx.moveTo(t * 0.76, y);
  ctx.lineTo(t * 0.94, y + h / 2);
  ctx.lineTo(t * 0.76, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#374151';
  ctx.beginPath();
  ctx.moveTo(t * 0.88, y + h * 0.33);
  ctx.lineTo(t * 0.94, y + h / 2);
  ctx.lineTo(t * 0.88, y + h * 0.67);
  ctx.closePath();
  ctx.fill();
};

const ruban = (c: string): Dessin => (ctx, t) => {
  ctx.strokeStyle = c;
  ctx.lineWidth = t * 0.13;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(t * 0.3, t * 0.9);
  ctx.bezierCurveTo(t * 0.45, t * 0.62, t * 0.7, t * 0.36, t * 0.6, t * 0.18);
  ctx.bezierCurveTo(t * 0.52, t * 0.05, t * 0.32, t * 0.08, t * 0.37, t * 0.27);
  ctx.bezierCurveTo(t * 0.42, t * 0.45, t * 0.6, t * 0.66, t * 0.72, t * 0.9);
  ctx.stroke();
};

const etiquette = (c: string): Dessin => (ctx, t) => {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.moveTo(t * 0.12, t * 0.3);
  ctx.lineTo(t * 0.62, t * 0.3);
  ctx.lineTo(t * 0.9, t * 0.5);
  ctx.lineTo(t * 0.62, t * 0.7);
  ctx.lineTo(t * 0.12, t * 0.7);
  ctx.closePath();
  ctx.fill();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(t * 0.68, t * 0.5, t * 0.045, 0, TOUR);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = clair(c) ? '#1C1030' : '#FFFFFF';
  ctx.font = `800 ${Math.round(t * 0.26)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('%', t * 0.38, t * 0.51);
};

const moustache = (c: string): Dessin => (ctx, t) => {
  ctx.translate(t / 2, t / 2);
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.moveTo(0, -t * 0.04);
  ctx.bezierCurveTo(t * 0.1, -t * 0.16, t * 0.28, -t * 0.14, t * 0.34, -t * 0.02);
  ctx.bezierCurveTo(t * 0.4, t * 0.06, t * 0.46, t * 0.02, t * 0.48, -t * 0.06);
  ctx.bezierCurveTo(t * 0.48, t * 0.12, t * 0.3, t * 0.16, t * 0.16, t * 0.08);
  ctx.bezierCurveTo(t * 0.08, t * 0.04, t * 0.04, t * 0.06, 0, t * 0.08);
  ctx.bezierCurveTo(-t * 0.04, t * 0.06, -t * 0.08, t * 0.04, -t * 0.16, t * 0.08);
  ctx.bezierCurveTo(-t * 0.3, t * 0.16, -t * 0.48, t * 0.12, -t * 0.48, -t * 0.06);
  ctx.bezierCurveTo(-t * 0.46, t * 0.02, -t * 0.4, t * 0.06, -t * 0.34, -t * 0.02);
  ctx.bezierCurveTo(-t * 0.28, -t * 0.14, -t * 0.1, -t * 0.16, 0, -t * 0.04);
  ctx.fill();
};

const fantome = (accent: string): Dessin => (ctx, t) => {
  ctx.beginPath();
  ctx.moveTo(t * 0.2, t * 0.9);
  ctx.lineTo(t * 0.2, t * 0.45);
  ctx.arc(t * 0.5, t * 0.45, t * 0.3, Math.PI, 0);
  ctx.lineTo(t * 0.8, t * 0.9);
  ctx.quadraticCurveTo(t * 0.725, t * 0.8, t * 0.65, t * 0.9);
  ctx.quadraticCurveTo(t * 0.575, t * 0.8, t * 0.5, t * 0.9);
  ctx.quadraticCurveTo(t * 0.425, t * 0.8, t * 0.35, t * 0.9);
  ctx.quadraticCurveTo(t * 0.275, t * 0.8, t * 0.2, t * 0.9);
  ctx.closePath();
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = rgba(accent, 0.45);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#2A1636';
  for (const x of [0.41, 0.59]) {
    ctx.beginPath();
    ctx.ellipse(t * x, t * 0.46, t * 0.04, t * 0.06, 0, 0, TOUR);
    ctx.fill();
  }
};

function reglage(effet: EffetType, p: string, a: string): Reglage {
  switch (effet) {
    case 'neige':
      return { sprites: [sprite(boule(a))], taille: [6, 12], mode: 'chute', rotation: false };
    case 'coeurs':
      return { sprites: [sprite(coeur(p)), sprite(coeur(a))], taille: [14, 24], mode: 'chute', rotation: true };
    case 'fleurs':
      return { sprites: [sprite(fleur(p)), sprite(fleur(a))], taille: [16, 26], mode: 'chute', rotation: true };
    case 'oeufs':
      return { sprites: [sprite(oeuf(p, a)), sprite(oeuf(a, p)), sprite(oeuf('#A78BFA', a))], taille: [16, 26], mode: 'chute', rotation: true };
    case 'croissants':
      return { sprites: [sprite(croissant(a)), sprite(croissant(p))], taille: [16, 26], mode: 'chute', rotation: true };
    case 'moutons':
      return { sprites: [sprite(mouton)], taille: [28, 40], mode: 'traverse', rotation: false };
    case 'feuilles':
      return { sprites: [sprite(feuille(p)), sprite(feuille(a)), sprite(feuille('#B45309'))], taille: [16, 26], mode: 'chute', rotation: true };
    case 'cravates':
      return { sprites: [sprite(cravate(p)), sprite(cravate(a))], taille: [20, 30], mode: 'chute', rotation: true };
    case 'confettis':
      return { sprites: [sprite(confetti('#F77F00')), sprite(confetti('#FFFFFF')), sprite(confetti('#009E60'))], taille: [10, 16], mode: 'chute', rotation: true, flip: true };
    case 'crayons':
      return { sprites: [sprite(crayon(p)), sprite(crayon(a)), sprite(crayon('#EF4444'))], taille: [24, 36], mode: 'chute', rotation: true };
    case 'rubans':
      return { sprites: [sprite(ruban(p)), sprite(ruban(a))], taille: [16, 26], mode: 'chute', rotation: true };
    case 'etiquettes':
      return { sprites: [sprite(etiquette(p)), sprite(etiquette(a))], taille: [20, 30], mode: 'chute', rotation: true };
    case 'moustaches':
      return { sprites: [sprite(moustache(p)), sprite(moustache('#1F2937'))], taille: [22, 34], mode: 'chute', rotation: true };
    default:
      return { sprites: [], taille: [0, 0], mode: 'chute', rotation: false };
  }
}

function sceneParticules(cfg: Reglage, nombre: number, vitesse: number, largeur: number, hauteur: number): Scene {
  let L = largeur;
  let H = hauteur;
  const creer = (initial: boolean) => {
    const taille = alea(cfg.taille[0], cfg.taille[1]);
    const traverse = cfg.mode === 'traverse';
    return {
      x: traverse ? (initial ? alea(0, L) : -taille * 2) : alea(0, L),
      y: traverse ? alea(H * 0.2, H * 0.92) : initial ? alea(-H, H) : -taille * 2,
      base: 0,
      v: alea(traverse ? 30 : 18, traverse ? 55 : 40) * vitesse,
      taille,
      rot: cfg.rotation ? alea(0, TOUR) : 0,
      vr: cfg.rotation ? alea(-0.8, 0.8) : 0,
      amp: alea(8, 26),
      freq: alea(0.4, 1),
      phase: alea(0, TOUR),
      sprite: cfg.sprites[Math.floor(Math.random() * cfg.sprites.length)]
    };
  };
  const particules = Array.from({ length: nombre }, () => {
    const p = creer(true);
    p.base = p.x;
    return p;
  });

  return (ctx, dt, temps, largeurCourante, hauteurCourante) => {
    L = largeurCourante;
    H = hauteurCourante;
    for (let i = 0; i < particules.length; i++) {
      const p = particules[i];
      let x: number;
      let y: number;
      if (cfg.mode === 'traverse') {
        p.x += p.v * dt;
        x = p.x;
        y = p.y - Math.abs(Math.sin(temps * 2.4 * vitesse + p.phase)) * p.taille * 0.35;
        if (p.x > L + p.taille * 2) particules[i] = creer(false);
      } else {
        p.y += p.v * dt;
        p.rot += p.vr * dt;
        x = p.base + Math.sin(temps * p.freq + p.phase) * p.amp;
        y = p.y;
        if (p.y > H + p.taille * 2) {
          const nouvelle = creer(false);
          nouvelle.base = nouvelle.x;
          particules[i] = nouvelle;
        }
      }
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(p.rot);
      if (cfg.flip) ctx.scale(Math.cos(temps * 2.5 + p.phase), 1);
      ctx.drawImage(p.sprite, -p.taille / 2, -p.taille / 2, p.taille, p.taille);
      ctx.restore();
    }
  };
}

function sceneFeux(p: string, a: string, nombre: number, vitesse: number): Scene {
  const couleurs = [p, a];
  const etincelles: Array<{ x: number; y: number; vx: number; vy: number; vie: number; max: number; couleur: string }> = [];
  let prochain = 0.8;

  return (ctx, dt, _temps, L, H) => {
    prochain -= dt;
    if (prochain <= 0) {
      const cx = L * alea(0.15, 0.85);
      const cy = H * alea(0.12, 0.42);
      const n = 24 + nombre;
      const couleur = couleurs[Math.floor(Math.random() * couleurs.length)];
      for (let i = 0; i < n; i++) {
        const angle = (TOUR * i) / n + alea(0, 0.15);
        const v = alea(70, 140);
        etincelles.push({ x: cx, y: cy, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, vie: 0, max: alea(1.3, 1.9), couleur });
      }
      prochain = alea(2.4, 3.8) / vitesse;
    }
    ctx.lineCap = 'round';
    ctx.lineWidth = 2.4;
    for (let i = etincelles.length - 1; i >= 0; i--) {
      const e = etincelles[i];
      e.vie += dt;
      if (e.vie >= e.max) {
        etincelles.splice(i, 1);
        continue;
      }
      e.vx *= 1 - 0.9 * dt;
      e.vy = e.vy * (1 - 0.9 * dt) + 60 * dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      ctx.globalAlpha = 1 - e.vie / e.max;
      ctx.strokeStyle = e.couleur;
      ctx.beginPath();
      ctx.moveTo(e.x - e.vx * 0.06, e.y - e.vy * 0.06);
      ctx.lineTo(e.x, e.y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };
}

function chauveSouris(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, battement: number) {
  const w = Math.sin(battement) * 0.5 + 0.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#2A1636';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(s * 0.5, -s * 0.6 * w - s * 0.1, s, -s * 0.2 * w);
  ctx.quadraticCurveTo(s * 0.75, s * 0.05, s * 0.6, s * 0.15);
  ctx.quadraticCurveTo(s * 0.4, s * 0.05, s * 0.2, s * 0.2);
  ctx.lineTo(0, s * 0.1);
  ctx.lineTo(-s * 0.2, s * 0.2);
  ctx.quadraticCurveTo(-s * 0.4, s * 0.05, -s * 0.6, s * 0.15);
  ctx.quadraticCurveTo(-s * 0.75, s * 0.05, -s, -s * 0.2 * w);
  ctx.quadraticCurveTo(-s * 0.5, -s * 0.6 * w - s * 0.1, 0, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, s * 0.05, s * 0.12, s * 0.18, 0, 0, TOUR);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-s * 0.1, -s * 0.06);
  ctx.lineTo(-s * 0.07, -s * 0.22);
  ctx.lineTo(-s * 0.02, -s * 0.1);
  ctx.moveTo(s * 0.1, -s * 0.06);
  ctx.lineTo(s * 0.07, -s * 0.22);
  ctx.lineTo(s * 0.02, -s * 0.1);
  ctx.fill();
  ctx.restore();
}

function araignee(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#1F1B24';
  ctx.lineWidth = 1.6;
  for (const sens of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const angle = -0.6 + i * 0.4;
      const kx = sens * 10 * Math.cos(angle);
      const ky = 10 * Math.sin(angle) - 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(kx, ky);
      ctx.lineTo(kx + sens * 5, ky + 7);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#1F1B24';
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, TOUR);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -8, 4.5, 0, TOUR);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  for (const x of [-1.6, 1.6]) {
    ctx.beginPath();
    ctx.arc(x, -9, 1, 0, TOUR);
    ctx.fill();
  }
  ctx.restore();
}

function sceneHalloween(a: string, nombre: number, vitesse: number, largeur: number): Scene {
  const spriteFantome = sprite(fantome(a));
  const chauves = Array.from({ length: Math.max(2, Math.round(nombre / 4)) }, () => ({
    x: alea(0, largeur),
    y: alea(0.1, 0.55),
    v: alea(50, 90) * vitesse,
    taille: alea(22, 32),
    phase: alea(0, TOUR)
  }));
  const fantomes = Array.from({ length: 2 }, () => ({ x: alea(0, largeur), y: alea(0.3, 0.8), v: alea(12, 20) * vitesse, taille: alea(40, 52), phase: alea(0, TOUR) }));

  return (ctx, dt, temps, L, H) => {
    const ax = L * 0.9;
    const longueur = 90 + (Math.sin(temps * 0.6 * vitesse) * 0.5 + 0.5) * 120;
    ctx.strokeStyle = 'rgba(55,48,63,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ax, 0);
    ctx.lineTo(ax, longueur);
    ctx.stroke();
    araignee(ctx, ax, longueur + 12);

    for (const f of fantomes) {
      f.x += f.v * dt;
      if (f.x > L + 60) f.x = -60;
      const y = f.y * H + Math.sin(temps * 0.9 + f.phase) * 12;
      ctx.globalAlpha = 0.85;
      ctx.drawImage(spriteFantome, f.x - f.taille / 2, y - f.taille / 2, f.taille, f.taille);
      ctx.globalAlpha = 1;
    }

    for (const c of chauves) {
      c.x += c.v * dt;
      if (c.x > L + 40) {
        c.x = -40;
        c.y = alea(0.1, 0.55);
      }
      chauveSouris(ctx, c.x, c.y * H + Math.sin(temps * 1.5 + c.phase) * 18, c.taille, temps * 9 * vitesse + c.phase);
    }
  };
}

export function EffetsCanvas({ effet, principale, accent, quantite, vitesse, opacite }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let largeur = 0;
    let hauteur = 0;
    const dimensionner = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      largeur = window.innerWidth;
      hauteur = window.innerHeight;
      canvas.width = largeur * dpr;
      canvas.height = hauteur * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    dimensionner();

    const nombre = largeur < 768 ? Math.max(3, Math.round(quantite / 2)) : quantite;
    const scene =
      effet === 'feux'
        ? sceneFeux(principale, accent, nombre, vitesse)
        : effet === 'halloween'
          ? sceneHalloween(accent, nombre, vitesse, largeur)
          : sceneParticules(reglage(effet, principale, accent), nombre, vitesse, largeur, hauteur);

    let raf = 0;
    let dernier = 0;
    let temps = 0;
    const boucle = (maintenant: number) => {
      const dt = dernier ? Math.min(0.05, (maintenant - dernier) / 1000) : 0;
      dernier = maintenant;
      temps += dt;
      ctx.clearRect(0, 0, largeur, hauteur);
      scene(ctx, dt, temps, largeur, hauteur);
      raf = requestAnimationFrame(boucle);
    };
    const demarrer = () => {
      if (raf) return;
      dernier = 0;
      raf = requestAnimationFrame(boucle);
    };
    const arreter = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const visibilite = () => (document.hidden ? arreter() : demarrer());

    document.addEventListener('visibilitychange', visibilite);
    window.addEventListener('resize', dimensionner);
    if (!document.hidden) demarrer();

    return () => {
      arreter();
      document.removeEventListener('visibilitychange', visibilite);
      window.removeEventListener('resize', dimensionner);
    };
  }, [effet, principale, accent, quantite, vitesse]);

  return <canvas ref={ref} className="theme-canvas" style={{ opacity: opacite / 100 }} aria-hidden="true" />;
}
