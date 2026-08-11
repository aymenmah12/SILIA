const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const outputDir = path.join(process.cwd(), 'docs', 'uml');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

async function svgToPng(svgContent, pngPath) {
  const buffer = Buffer.from(svgContent, 'utf8');
  await sharp(buffer)
    .png()
    .toFile(pngPath);
  console.log(`Generated PNG: ${pngPath}`);
}

// ----------------------------------------------------------------------------
// 1. USE CASE DIAGRAM
// ----------------------------------------------------------------------------
function generateUseCaseDiagram() {
  const width = 1400;
  const height = 950;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <style>
    .bg { fill: #f8fafc; }
    .title { font-family: 'Segoe UI', Arial, sans-serif; font-size: 24px; font-weight: bold; fill: #0f172a; }
    .subtitle { font-family: 'Segoe UI', Arial, sans-serif; font-size: 14px; fill: #475569; }
    .system-box { fill: #ffffff; stroke: #2563eb; stroke-width: 2.5; stroke-dasharray: 6 6; rx: 16; }
    .system-title { font-family: 'Segoe UI', Arial, sans-serif; font-size: 18px; font-weight: bold; fill: #1e3a8a; }
    
    .actor-box { fill: #ffffff; stroke: #1e293b; stroke-width: 2; rx: 12; filter: drop-shadow(0 4px 6px rgba(0,0,0,0.05)); }
    .actor-title { font-family: 'Segoe UI', Arial, sans-serif; font-size: 15px; font-weight: bold; fill: #0f172a; text-anchor: middle; }
    .actor-sub { font-family: 'Segoe UI', Arial, sans-serif; font-size: 12px; fill: #64748b; text-anchor: middle; }
    
    .usecase { fill: #f0f9ff; stroke: #0284c7; stroke-width: 1.8; rx: 20; }
    .usecase-admin { fill: #fef2f2; stroke: #dc2626; stroke-width: 1.8; rx: 20; }
    .usecase-emp { fill: #eef2ff; stroke: #4f46e5; stroke-width: 1.8; rx: 20; }
    .usecase-common { fill: #f8fafc; stroke: #475569; stroke-width: 1.8; rx: 20; }
    .uc-text { font-family: 'Segoe UI', Arial, sans-serif; font-size: 12px; font-weight: 600; fill: #0f172a; text-anchor: middle; }
    
    .line { stroke: #64748b; stroke-width: 1.5; }
    .include-line { stroke: #2563eb; stroke-width: 1.2; stroke-dasharray: 4 4; marker-end: url(#arrow); }
    .label { font-family: 'Segoe UI', Arial, sans-serif; font-size: 10px; font-weight: bold; fill: #2563eb; text-anchor: middle; }
  </style>

  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="#2563eb"/>
    </marker>
  </defs>

  <rect width="${width}" height="${height}" class="bg" />

  <text x="50" y="45" class="title">Diagramme de Cas d'Utilisation (Use Case Diagram)</text>
  <text x="50" y="70" class="subtitle">Plateforme SILIA - Système de Déclaration et Suivi des Sinistres Automobiles</text>

  <rect x="280" y="100" width="840" height="810" class="system-box" />
  <text x="310" y="135" class="system-title">Système SILIA (Gestion des Sinistres Auto)</text>

  <!-- ACTOR 1: Assuré -->
  <g transform="translate(40, 320)">
    <rect x="0" y="0" width="180" height="150" class="actor-box" />
    <circle cx="90" cy="40" r="18" fill="#e0f2fe" stroke="#0284c7" stroke-width="2" />
    <path d="M 90 58 L 90 90 M 65 72 L 115 72 M 90 90 L 72 120 M 90 90 L 108 120" stroke="#0284c7" stroke-width="2.5" stroke-linecap="round" />
    <text x="90" y="136" class="actor-title">Assuré (Utilisateur)</text>
  </g>

  <!-- ACTOR 2: Employé -->
  <g transform="translate(1180, 220)">
    <rect x="0" y="0" width="180" height="150" class="actor-box" />
    <circle cx="90" cy="40" r="18" fill="#e0e7ff" stroke="#4338ca" stroke-width="2" />
    <path d="M 90 58 L 90 90 M 65 72 L 115 72 M 90 90 L 72 120 M 90 90 L 108 120" stroke="#4338ca" stroke-width="2.5" stroke-linecap="round" />
    <text x="90" y="136" class="actor-title">Employé</text>
    <text x="90" y="148" class="actor-sub">(Gestionnaire)</text>
  </g>

  <!-- ACTOR 3: Admin -->
  <g transform="translate(1180, 580)">
    <rect x="0" y="0" width="180" height="150" class="actor-box" />
    <circle cx="90" cy="40" r="18" fill="#fee2e2" stroke="#dc2626" stroke-width="2" />
    <path d="M 90 58 L 90 90 M 65 72 L 115 72 M 90 90 L 72 120 M 90 90 L 108 120" stroke="#dc2626" stroke-width="2.5" stroke-linecap="round" />
    <text x="90" y="136" class="actor-title">Administrateur</text>
    <text x="90" y="148" class="actor-sub">(SILIA Admin)</text>
  </g>

  <!-- COMMON USE CASES -->
  <g transform="translate(320, 160)">
    <rect x="0" y="0" width="220" height="42" class="usecase-common" />
    <text x="110" y="26" class="uc-text">S'inscrire (Créer compte)</text>
  </g>

  <g transform="translate(590, 160)">
    <rect x="0" y="0" width="220" height="42" class="usecase-common" />
    <text x="110" y="26" class="uc-text">Se connecter (Authentification)</text>
  </g>

  <g transform="translate(860, 160)">
    <rect x="0" y="0" width="220" height="42" class="usecase-common" />
    <text x="110" y="26" class="uc-text">Gérer son profil &amp; mot de passe</text>
  </g>

  <!-- ASSURÉ USE CASES -->
  <g transform="translate(320, 260)">
    <rect x="0" y="0" width="240" height="50" class="usecase" />
    <text x="120" y="30" class="uc-text">Déclarer un sinistre automobile</text>
  </g>

  <g transform="translate(320, 360)">
    <rect x="0" y="0" width="240" height="42" class="usecase" />
    <text x="120" y="26" class="uc-text">Renseigner infos véhicules (V1/V2)</text>
  </g>

  <g transform="translate(320, 440)">
    <rect x="0" y="0" width="240" height="42" class="usecase" />
    <text x="120" y="26" class="uc-text">Saisir détails, date, lieu &amp; dégâts</text>
  </g>

  <g transform="translate(320, 520)">
    <rect x="0" y="0" width="240" height="42" class="usecase" />
    <text x="120" y="26" class="uc-text">Téléverser photos &amp; constats</text>
  </g>

  <g transform="translate(320, 620)">
    <rect x="0" y="0" width="240" height="46" class="usecase" />
    <text x="120" y="28" class="uc-text">Consulter la liste de mes sinistres</text>
  </g>

  <g transform="translate(320, 710)">
    <rect x="0" y="0" width="240" height="46" class="usecase" />
    <text x="120" y="28" class="uc-text">Suivre l'avancement d'un sinistre</text>
  </g>

  <g transform="translate(320, 800)">
    <rect x="0" y="0" width="240" height="46" class="usecase" />
    <text x="120" y="28" class="uc-text">Ajouter photos/notes complémentaires</text>
  </g>

  <!-- EMPLOYÉ USE CASES -->
  <g transform="translate(840, 260)">
    <rect x="0" y="0" width="240" height="46" class="usecase-emp" />
    <text x="120" y="28" class="uc-text">Consulter les dossiers attribués</text>
  </g>

  <g transform="translate(840, 340)">
    <rect x="0" y="0" width="240" height="46" class="usecase-emp" />
    <text x="120" y="28" class="uc-text">Examiner les pièces &amp; véhicules</text>
  </g>

  <g transform="translate(840, 420)">
    <rect x="0" y="0" width="240" height="46" class="usecase-emp" />
    <text x="120" y="28" class="uc-text">Mettre à jour le statut du dossier</text>
  </g>

  <g transform="translate(840, 500)">
    <rect x="0" y="0" width="240" height="46" class="usecase-emp" />
    <text x="120" y="28" class="uc-text">Ajouter des observations d'expertise</text>
  </g>

  <!-- ADMIN USE CASES -->
  <g transform="translate(840, 600)">
    <rect x="0" y="0" width="240" height="46" class="usecase-admin" />
    <text x="120" y="28" class="uc-text">Superviser la totalité des sinistres</text>
  </g>

  <g transform="translate(840, 680)">
    <rect x="0" y="0" width="240" height="46" class="usecase-admin" />
    <text x="120" y="28" class="uc-text">Attribuer un sinistre à un employé</text>
  </g>

  <g transform="translate(840, 760)">
    <rect x="0" y="0" width="240" height="46" class="usecase-admin" />
    <text x="120" y="28" class="uc-text">Gérer l'équipe des employés &amp; droits</text>
  </g>

  <g transform="translate(840, 840)">
    <rect x="0" y="0" width="240" height="46" class="usecase-admin" />
    <text x="120" y="28" class="uc-text">Gérer les comptes assurés &amp; stats</text>
  </g>

  <!-- CONNECTIONS -->
  <line x1="220" y1="350" x2="320" y2="181" class="line" />
  <line x1="220" y1="370" x2="590" y2="181" class="line" />
  <line x1="220" y1="390" x2="860" y2="181" class="line" />

  <line x1="220" y1="395" x2="320" y2="285" class="line" stroke-width="2" />
  <line x1="220" y1="410" x2="320" y2="643" class="line" stroke-width="2" />
  <line x1="220" y1="425" x2="320" y2="733" class="line" stroke-width="2" />
  <line x1="220" y1="440" x2="320" y2="823" class="line" stroke-width="2" />

  <line x1="440" y1="310" x2="440" y2="360" class="include-line" />
  <text x="440" y="338" class="label">&lt;&lt;include&gt;&gt;</text>

  <line x1="440" y1="402" x2="440" y2="440" class="include-line" />
  <text x="440" y="424" class="label">&lt;&lt;include&gt;&gt;</text>

  <line x1="440" y1="482" x2="440" y2="520" class="include-line" />
  <text x="440" y="504" class="label">&lt;&lt;include&gt;&gt;</text>

  <line x1="1180" y1="280" x2="810" y2="181" class="line" />
  <line x1="1180" y1="290" x2="1080" y2="283" class="line" stroke-width="2" />
  <line x1="1180" y1="300" x2="1080" y2="363" class="line" stroke-width="2" />
  <line x1="1180" y1="310" x2="1080" y2="443" class="line" stroke-width="2" />
  <line x1="1180" y1="320" x2="1080" y2="523" class="line" stroke-width="2" />

  <line x1="1180" y1="630" x2="1080" y2="181" class="line" />
  <line x1="1180" y1="640" x2="1080" y2="623" class="line" stroke-width="2" />
  <line x1="1180" y1="650" x2="1080" y2="703" class="line" stroke-width="2" />
  <line x1="1180" y1="660" x2="1080" y2="783" class="line" stroke-width="2" />
  <line x1="1180" y1="670" x2="1080" y2="863" class="line" stroke-width="2" />

  </svg>`;
}

// ----------------------------------------------------------------------------
// 2. ACTIVITY DIAGRAM
// ----------------------------------------------------------------------------
function generateActivityDiagram() {
  const width = 1300;
  const height = 1100;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <style>
    .bg { fill: #f8fafc; }
    .title { font-family: 'Segoe UI', Arial, sans-serif; font-size: 24px; font-weight: bold; fill: #0f172a; }
    .subtitle { font-family: 'Segoe UI', Arial, sans-serif; font-size: 14px; fill: #475569; }
    
    .lane-bg-1 { fill: #ffffff; stroke: #cbd5e1; stroke-width: 1.5; }
    .lane-bg-2 { fill: #f8fafc; stroke: #cbd5e1; stroke-width: 1.5; }
    .lane-bg-3 { fill: #ffffff; stroke: #cbd5e1; stroke-width: 1.5; }
    .lane-bg-4 { fill: #f8fafc; stroke: #cbd5e1; stroke-width: 1.5; }
    
    .lane-header { font-family: 'Segoe UI', Arial, sans-serif; font-size: 16px; font-weight: bold; fill: #1e293b; text-anchor: middle; }
    
    .start-node { fill: #0f172a; stroke: #334155; stroke-width: 2; }
    .end-node-outer { fill: #ffffff; stroke: #0f172a; stroke-width: 2.5; }
    .end-node-inner { fill: #0f172a; }
    
    .action-user { fill: #eff6ff; stroke: #2563eb; stroke-width: 2; rx: 10; }
    .action-sys { fill: #f0fdf4; stroke: #16a34a; stroke-width: 2; rx: 10; }
    .action-admin { fill: #fef2f2; stroke: #dc2626; stroke-width: 2; rx: 10; }
    .action-emp { fill: #f5f3ff; stroke: #7c3aed; stroke-width: 2; rx: 10; }
    
    .node-text { font-family: 'Segoe UI', Arial, sans-serif; font-size: 12px; font-weight: 600; fill: #0f172a; text-anchor: middle; }
    
    .decision { fill: #fffbe6; stroke: #d97706; stroke-width: 2; }
    .decision-text { font-family: 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: bold; fill: #b45309; text-anchor: middle; }
    
    .flow-line { stroke: #475569; stroke-width: 2; fill: none; marker-end: url(#arrow-flow); }
    .condition-text { font-family: 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: bold; fill: #2563eb; }
  </style>

  <defs>
    <marker id="arrow-flow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="#475569"/>
    </marker>
  </defs>

  <rect width="${width}" height="${height}" class="bg" />

  <text x="50" y="45" class="title">Diagramme d'Activité (Activity Diagram)</text>
  <text x="50" y="70" class="subtitle">Processus complet de déclaration, attribution et traitement d'un sinistre automobile</text>

  <!-- SWIMLANES -->
  <rect x="50" y="100" width="290" height="960" class="lane-bg-1" />
  <text x="195" y="130" class="lane-header">Assuré (Utilisateur)</text>

  <rect x="340" y="100" width="300" height="960" class="lane-bg-2" />
  <text x="490" y="130" class="lane-header">Système Backend SILIA</text>

  <rect x="640" y="100" width="300" height="960" class="lane-bg-3" />
  <text x="790" y="130" class="lane-header">Administrateur</text>

  <rect x="940" y="100" width="310" height="960" class="lane-bg-4" />
  <text x="1095" y="130" class="lane-header">Employé (Gestionnaire)</text>

  <!-- START NODE -->
  <circle cx="195" cy="170" r="12" class="start-node" />

  <!-- ACTIONS -->
  <g transform="translate(85, 210)">
    <rect width="220" height="50" class="action-user" />
    <text x="110" y="22" class="node-text">Connexion à l'espace assuré</text>
    <text x="110" y="38" class="node-text">et choix "Déclarer un sinistre"</text>
  </g>

  <g transform="translate(85, 290)">
    <rect width="220" height="55" class="action-user" />
    <text x="110" y="22" class="node-text">Saisie infos véhicules V1/V2,</text>
    <text x="110" y="38" class="node-text">date, lieu, circonstances &amp; dégâts</text>
  </g>

  <g transform="translate(85, 375)">
    <rect width="220" height="50" class="action-user" />
    <text x="110" y="22" class="node-text">Téléversement des photos</text>
    <text x="110" y="38" class="node-text">et du constat amiable</text>
  </g>

  <g transform="translate(380, 375)">
    <rect width="220" height="55" class="action-sys" />
    <text x="110" y="22" class="node-text">Validation, génération N° SIN-2026</text>
    <text x="110" y="38" class="node-text">&amp; enregistrement BDD SQL</text>
  </g>

  <g transform="translate(380, 460)">
    <rect width="220" height="45" class="action-sys" />
    <text x="110" y="20" class="node-text">Statut: "Déclaration envoyée"</text>
    <text x="110" y="34" class="node-text"></text>
  </g>

  <g transform="translate(680, 460)">
    <rect width="220" height="50" class="action-admin" />
    <text x="110" y="22" class="node-text">Supervision globale et</text>
    <text x="110" y="38" class="node-text">attribution du sinistre à l'employé</text>
  </g>

  <g transform="translate(985, 460)">
    <rect width="220" height="50" class="action-emp" />
    <text x="110" y="22" class="node-text">Consultation du dossier attribué</text>
    <text x="110" y="38" class="node-text">&amp; examen des véhicules/photos</text>
  </g>

  <g transform="translate(985, 545)">
    <rect width="220" height="45" class="action-emp" />
    <text x="110" y="20" class="node-text">Mise à jour du statut:</text>
    <text x="110" y="35" class="node-text">"En cours d'expertise"</text>
  </g>

  <polygon points="1095,630 1175,665 1095,700 1015,665" class="decision" />
  <text x="1095" y="662" class="decision-text">Pièces &amp; infos</text>
  <text x="1095" y="674" class="decision-text">suffisantes ?</text>

  <g transform="translate(985, 740)">
    <rect width="220" height="50" class="action-emp" />
    <text x="110" y="20" class="node-text">Statut: "Informations</text>
    <text x="110" y="36" class="node-text">complémentaires demandées"</text>
  </g>

  <g transform="translate(85, 740)">
    <rect width="220" height="50" class="action-user" />
    <text x="110" y="22" class="node-text">Ajout de nouvelles photos,</text>
    <text x="110" y="38" class="node-text">documents ou observations</text>
  </g>

  <g transform="translate(985, 830)">
    <rect width="220" height="55" class="action-emp" />
    <text x="110" y="20" class="node-text">Saisie de la note d'expertise</text>
    <text x="110" y="38" class="node-text">&amp; statut: "Acceptée" / "Refusée"</text>
  </g>

  <g transform="translate(985, 915)">
    <rect width="220" height="45" class="action-emp" />
    <text x="110" y="20" class="node-text">Clôture du dossier</text>
    <text x="110" y="34" class="node-text">"Dossier clôturé"</text>
  </g>

  <g transform="translate(380, 915)">
    <rect width="220" height="45" class="action-sys" />
    <text x="110" y="20" class="node-text">Journalisation historique</text>
    <text x="110" y="34" class="node-text">claim_status_history</text>
  </g>

  <circle cx="195" cy="937" r="14" class="end-node-outer" />
  <circle cx="195" cy="937" r="8" class="end-node-inner" />

  <!-- FLOW LINES -->
  <path d="M 195 182 L 195 210" class="flow-line" />
  <path d="M 195 260 L 195 290" class="flow-line" />
  <path d="M 195 345 L 195 375" class="flow-line" />
  <path d="M 305 400 L 380 400" class="flow-line" />
  <path d="M 490 430 L 490 460" class="flow-line" />
  <path d="M 600 482 L 680 482" class="flow-line" />
  <path d="M 900 485 L 985 485" class="flow-line" />
  <path d="M 1095 510 L 1095 545" class="flow-line" />
  <path d="M 1095 590 L 1095 630" class="flow-line" />

  <path d="M 1095 700 L 1095 740" class="flow-line" />
  <text x="1105" y="722" class="condition-text">Non</text>

  <path d="M 985 765 L 305 765" class="flow-line" />
  <path d="M 195 740 L 195 710 L 1095 710 L 1095 590" class="flow-line" />

  <path d="M 1175 665 L 1235 665 L 1235 857 L 1205 857" class="flow-line" />
  <text x="1185" y="658" class="condition-text">Oui</text>

  <path d="M 1095 885 L 1095 915" class="flow-line" />
  <path d="M 985 937 L 600 937" class="flow-line" />
  <path d="M 380 937 L 210 937" class="flow-line" />

  </svg>`;
}

// ----------------------------------------------------------------------------
// 3. CLASS DIAGRAM
// ----------------------------------------------------------------------------
function generateClassDiagram() {
  const width = 1500;
  const height = 1100;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <style>
    .bg { fill: #f8fafc; }
    .title { font-family: 'Segoe UI', Arial, sans-serif; font-size: 24px; font-weight: bold; fill: #0f172a; }
    .subtitle { font-family: 'Segoe UI', Arial, sans-serif; font-size: 14px; fill: #475569; }

    .class-box { fill: #ffffff; stroke: #1e293b; stroke-width: 2; rx: 8; filter: drop-shadow(0 4px 6px rgba(0,0,0,0.04)); }
    .class-box-core { fill: #ffffff; stroke: #2563eb; stroke-width: 2.5; rx: 8; filter: drop-shadow(0 4px 8px rgba(37,99,235,0.08)); }
    
    .class-header { fill: #1e293b; rx: 6 6 0 0; }
    .class-header-core { fill: #1d4ed8; rx: 6 6 0 0; }
    .class-header-emp { fill: #4338ca; rx: 6 6 0 0; }
    .class-header-admin { fill: #991b1b; rx: 6 6 0 0; }
    
    .header-title { font-family: 'Segoe UI', Arial, sans-serif; font-size: 14px; font-weight: bold; fill: #ffffff; text-anchor: middle; }
    .header-stereotype { font-family: 'Segoe UI', Arial, sans-serif; font-size: 10px; font-style: italic; fill: #cbd5e1; text-anchor: middle; }
    
    .attr-text { font-family: 'Consolas', 'Courier New', monospace; font-size: 11px; fill: #334155; }
    .pk { font-weight: bold; fill: #0284c7; }
    .fk { font-weight: bold; fill: #d97706; }
    
    .divider { stroke: #e2e8f0; stroke-width: 1.5; }
    
    .relation-line { stroke: #475569; stroke-width: 1.8; fill: none; }
    .cardinality { font-family: 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: bold; fill: #2563eb; }
    .rel-label { font-family: 'Segoe UI', Arial, sans-serif; font-size: 10px; font-style: italic; fill: #64748b; }
  </style>

  <rect width="${width}" height="${height}" class="bg" />

  <text x="50" y="45" class="title">Diagramme de Classes (Class Diagram - Modèle SQL SILIA)</text>
  <text x="50" y="70" class="subtitle">Entités, attributs, types et relations issus exactement de schema.sql</text>

  <!-- CLASS 1: User -->
  <g transform="translate(50, 120)">
    <rect width="260" height="250" class="class-box" />
    <rect width="260" height="36" class="class-header" />
    <text x="130" y="16" class="header-stereotype">&lt;&lt;Entity / Table&gt;&gt;</text>
    <text x="130" y="30" class="header-title">User (users)</text>
    
    <text x="12" y="54" class="attr-text pk">+ id : VARCHAR(36) [PK]</text>
    <text x="12" y="72" class="attr-text">+ nom : VARCHAR(100)</text>
    <text x="12" y="90" class="attr-text">+ prenom : VARCHAR(100)</text>
    <text x="12" y="108" class="attr-text">+ email : VARCHAR(150) [UNIQUE]</text>
    <text x="12" y="126" class="attr-text">+ telephone : VARCHAR(30)</text>
    <text x="12" y="144" class="attr-text">+ adresse : TEXT</text>
    <text x="12" y="162" class="attr-text">+ password_hash : VARCHAR(255)</text>
    <text x="12" y="180" class="attr-text">+ is_active : INT = 1</text>
    <text x="12" y="198" class="attr-text">+ created_at : DATETIME</text>

    <line x1="0" y1="210" x2="260" y2="210" class="divider" />
    <text x="12" y="230" class="attr-text">+ createClaim()</text>
  </g>

  <!-- CLASS 2: Employee -->
  <g transform="translate(1180, 120)">
    <rect width="270" height="280" class="class-box" />
    <rect width="270" height="36" class="class-header-emp" />
    <text x="135" y="16" class="header-stereotype">&lt;&lt;Entity / Table&gt;&gt;</text>
    <text x="135" y="30" class="header-title">Employee (employees)</text>
    
    <text x="12" y="54" class="attr-text pk">+ id : VARCHAR(36) [PK]</text>
    <text x="12" y="72" class="attr-text">+ nom : VARCHAR(100)</text>
    <text x="12" y="90" class="attr-text">+ prenom : VARCHAR(100)</text>
    <text x="12" y="108" class="attr-text">+ email : VARCHAR(150) [UNIQUE]</text>
    <text x="12" y="126" class="attr-text">+ telephone : VARCHAR(30)</text>
    <text x="12" y="144" class="attr-text">+ password_hash : VARCHAR(255)</text>
    <text x="12" y="162" class="attr-text">+ matricule : VARCHAR(50) [UNIQUE]</text>
    <text x="12" y="180" class="attr-text">+ role_description : VARCHAR(100)</text>
    <text x="12" y="198" class="attr-text">+ can_view_all : INT = 0</text>
    <text x="12" y="216" class="attr-text">+ can_edit_status : INT = 1</text>
    <text x="12" y="234" class="attr-text">+ can_add_notes : INT = 1</text>

    <line x1="0" y1="244" x2="270" y2="244" class="divider" />
    <text x="12" y="262" class="attr-text">+ processClaim()</text>
  </g>

  <!-- CLASS 3: Admin -->
  <g transform="translate(1180, 460)">
    <rect width="270" height="180" class="class-box" />
    <rect width="270" height="36" class="class-header-admin" />
    <text x="135" y="16" class="header-stereotype">&lt;&lt;Entity / Table&gt;&gt;</text>
    <text x="135" y="30" class="header-title">Admin (admin)</text>
    
    <text x="12" y="54" class="attr-text pk">+ id : VARCHAR(36) [PK]</text>
    <text x="12" y="72" class="attr-text">+ username : VARCHAR(50) [UNIQUE]</text>
    <text x="12" y="90" class="attr-text">+ password_hash : VARCHAR(255)</text>
    <text x="12" y="108" class="attr-text">+ nom : VARCHAR(100)</text>
    <text x="12" y="126" class="attr-text">+ prenom : VARCHAR(100)</text>
    <text x="12" y="144" class="attr-text">+ email : VARCHAR(150)</text>

    <line x1="0" y1="154" x2="270" y2="154" class="divider" />
    <text x="12" y="170" class="attr-text">+ assignClaim() / manageUsers()</text>
  </g>

  <!-- CLASS 4: Claim -->
  <g transform="translate(560, 120)">
    <rect width="360" height="320" class="class-box-core" />
    <rect width="360" height="38" class="class-header-core" />
    <text x="180" y="16" class="header-stereotype">&lt;&lt;Central Entity / Table&gt;&gt;</text>
    <text x="180" y="32" class="header-title">Claim (claims)</text>
    
    <text x="12" y="56" class="attr-text pk">+ id : VARCHAR(36) [PK]</text>
    <text x="12" y="74" class="attr-text">+ claim_number : VARCHAR(30) [UNIQUE]</text>
    <text x="12" y="92" class="attr-text fk">+ user_id : VARCHAR(36) [FK -&gt; users.id]</text>
    <text x="12" y="110" class="attr-text">+ status : VARCHAR(60)</text>
    <text x="12" y="128" class="attr-text fk">+ assigned_employee_id : VARCHAR(36) [FK -&gt; employees.id]</text>
    <text x="12" y="146" class="attr-text">+ incident_date : VARCHAR(20)</text>
    <text x="12" y="164" class="attr-text">+ incident_time : VARCHAR(10)</text>
    <text x="12" y="182" class="attr-text">+ incident_location : TEXT</text>
    <text x="12" y="200" class="attr-text">+ incident_description : TEXT</text>
    <text x="12" y="218" class="attr-text">+ circumstances : TEXT</text>
    <text x="12" y="236" class="attr-text">+ damages_observed : TEXT</text>
    <text x="12" y="254" class="attr-text">+ witnesses : TEXT [NULL]</text>
    <text x="12" y="272" class="attr-text">+ created_at / updated_at : DATETIME</text>

    <line x1="0" y1="282" x2="360" y2="282" class="divider" />
    <text x="12" y="302" class="attr-text">+ updateStatus() / assignEmployee()</text>
  </g>

  <!-- CLASS 5: Vehicle -->
  <g transform="translate(50, 500)">
    <rect width="280" height="260" class="class-box" />
    <rect width="280" height="36" class="class-header" />
    <text x="140" y="16" class="header-stereotype">&lt;&lt;Entity / Table&gt;&gt;</text>
    <text x="140" y="30" class="header-title">Vehicle (vehicles)</text>
    
    <text x="12" y="54" class="attr-text pk">+ id : VARCHAR(36) [PK]</text>
    <text x="12" y="72" class="attr-text fk">+ claim_id : VARCHAR(36) [FK -&gt; claims.id]</text>
    <text x="12" y="90" class="attr-text">+ vehicle_type : VARCHAR(30)</text>
    <text x="12" y="108" class="attr-text">+ brand : VARCHAR(100)</text>
    <text x="12" y="126" class="attr-text">+ model : VARCHAR(100)</text>
    <text x="12" y="144" class="attr-text">+ license_plate : VARCHAR(50)</text>
    <text x="12" y="162" class="attr-text">+ year : INT</text>
    <text x="12" y="180" class="attr-text">+ color : VARCHAR(50)</text>
    <text x="12" y="198" class="attr-text">+ insurance_company : VARCHAR(100)</text>
    <text x="12" y="216" class="attr-text">+ insurance_contract_number : VARCHAR(100)</text>
  </g>

  <!-- CLASS 6: ClaimParticipant -->
  <g transform="translate(380, 500)">
    <rect width="280" height="230" class="class-box" />
    <rect width="280" height="36" class="class-header" />
    <text x="140" y="16" class="header-stereotype">&lt;&lt;Entity / Table&gt;&gt;</text>
    <text x="140" y="30" class="header-title">ClaimParticipant</text>
    
    <text x="12" y="54" class="attr-text pk">+ id : VARCHAR(36) [PK]</text>
    <text x="12" y="72" class="attr-text fk">+ claim_id : VARCHAR(36) [FK -&gt; claims.id]</text>
    <text x="12" y="90" class="attr-text">+ role : VARCHAR(50) = 'TIERS'</text>
    <text x="12" y="108" class="attr-text">+ full_name : VARCHAR(150)</text>
    <text x="12" y="126" class="attr-text">+ phone : VARCHAR(30)</text>
    <text x="12" y="144" class="attr-text">+ address : TEXT</text>
    <text x="12" y="162" class="attr-text">+ insurance_company : VARCHAR(100)</text>
    <text x="12" y="180" class="attr-text">+ insurance_contract_number : VARCHAR(100)</text>
  </g>

  <!-- CLASS 7: ClaimFile -->
  <g transform="translate(710, 500)">
    <rect width="270" height="220" class="class-box" />
    <rect width="270" height="36" class="class-header" />
    <text x="135" y="16" class="header-stereotype">&lt;&lt;Entity / Table&gt;&gt;</text>
    <text x="135" y="30" class="header-title">ClaimFile (claim_files)</text>
    
    <text x="12" y="54" class="attr-text pk">+ id : VARCHAR(36) [PK]</text>
    <text x="12" y="72" class="attr-text fk">+ claim_id : VARCHAR(36) [FK -&gt; claims.id]</text>
    <text x="12" y="90" class="attr-text">+ category : VARCHAR(50)</text>
    <text x="12" y="108" class="attr-text">+ file_name : VARCHAR(255)</text>
    <text x="12" y="126" class="attr-text">+ file_path : TEXT</text>
    <text x="12" y="144" class="attr-text">+ mime_type : VARCHAR(100)</text>
    <text x="12" y="162" class="attr-text">+ file_size : INT</text>
    <text x="12" y="180" class="attr-text">+ uploaded_at : DATETIME</text>
  </g>

  <!-- CLASS 8: ClaimNote -->
  <g transform="translate(560, 800)">
    <rect width="280" height="200" class="class-box" />
    <rect width="280" height="36" class="class-header" />
    <text x="140" y="16" class="header-stereotype">&lt;&lt;Entity / Table&gt;&gt;</text>
    <text x="140" y="30" class="header-title">ClaimNote (claim_notes)</text>
    
    <text x="12" y="54" class="attr-text pk">+ id : VARCHAR(36) [PK]</text>
    <text x="12" y="72" class="attr-text fk">+ claim_id : VARCHAR(36) [FK -&gt; claims.id]</text>
    <text x="12" y="90" class="attr-text">+ author_type : VARCHAR(20)</text>
    <text x="12" y="108" class="attr-text">+ author_id : VARCHAR(36)</text>
    <text x="12" y="126" class="attr-text">+ author_name : VARCHAR(150)</text>
    <text x="12" y="144" class="attr-text">+ content : TEXT</text>
    <text x="12" y="162" class="attr-text">+ created_at : DATETIME</text>
  </g>

  <!-- CLASS 9: ClaimStatusHistory -->
  <g transform="translate(900, 800)">
    <rect width="320" height="220" class="class-box" />
    <rect width="320" height="36" class="class-header" />
    <text x="160" y="16" class="header-stereotype">&lt;&lt;Entity / Table&gt;&gt;</text>
    <text x="160" y="30" class="header-title">ClaimStatusHistory</text>
    
    <text x="12" y="54" class="attr-text pk">+ id : VARCHAR(36) [PK]</text>
    <text x="12" y="72" class="attr-text fk">+ claim_id : VARCHAR(36) [FK -&gt; claims.id]</text>
    <text x="12" y="90" class="attr-text">+ old_status : VARCHAR(60)</text>
    <text x="12" y="108" class="attr-text">+ new_status : VARCHAR(60)</text>
    <text x="12" y="126" class="attr-text">+ changed_by_type : VARCHAR(20)</text>
    <text x="12" y="144" class="attr-text">+ changed_by_name : VARCHAR(150)</text>
    <text x="12" y="162" class="attr-text">+ comment : TEXT</text>
    <text x="12" y="180" class="attr-text">+ created_at : DATETIME</text>
  </g>

  <!-- RELATION LINES -->
  <line x1="310" y1="220" x2="560" y2="220" class="relation-line" />
  <text x="320" y="212" class="cardinality">1</text>
  <text x="535" y="212" class="cardinality">0..*</text>
  <text x="410" y="210" class="rel-label">Déclare &gt;</text>

  <line x1="1180" y1="220" x2="920" y2="220" class="relation-line" />
  <text x="1160" y="212" class="cardinality">0..1</text>
  <text x="935" y="212" class="cardinality">0..*</text>
  <text x="1020" y="210" class="rel-label">&lt; Traite / Attribué</text>

  <line x1="620" y1="440" x2="620" y2="470" class="relation-line" />
  <line x1="620" y1="470" x2="190" y2="470" class="relation-line" />
  <line x1="190" y1="470" x2="190" y2="500" class="relation-line" />
  <text x="628" y="455" class="cardinality">1</text>
  <text x="198" y="492" class="cardinality">1..*</text>

  <line x1="700" y1="440" x2="700" y2="470" class="relation-line" />
  <line x1="700" y1="470" x2="520" y2="470" class="relation-line" />
  <line x1="520" y1="470" x2="520" y2="500" class="relation-line" />
  <text x="708" y="455" class="cardinality">1</text>
  <text x="528" y="492" class="cardinality">0..*</text>

  <line x1="780" y1="440" x2="780" y2="470" class="relation-line" />
  <line x1="780" y1="470" x2="845" y2="470" class="relation-line" />
  <line x1="845" y1="470" x2="845" y2="500" class="relation-line" />
  <text x="788" y="455" class="cardinality">1</text>
  <text x="853" y="492" class="cardinality">0..*</text>

  <line x1="860" y1="440" x2="860" y2="760" class="relation-line" />
  <line x1="860" y1="760" x2="700" y2="760" class="relation-line" />
  <line x1="700" y1="760" x2="700" y2="800" class="relation-line" />
  <text x="868" y="455" class="cardinality">1</text>
  <text x="708" y="792" class="cardinality">0..*</text>

  <line x1="900" y1="440" x2="900" y2="760" class="relation-line" />
  <line x1="900" y1="760" x2="1060" y2="760" class="relation-line" />
  <line x1="1060" y1="760" x2="1060" y2="800" class="relation-line" />
  <text x="908" y="455" class="cardinality">1</text>
  <text x="1068" y="792" class="cardinality">0..*</text>

  </svg>`;
}

// ----------------------------------------------------------------------------
// 4. SEQUENCE DIAGRAM
// ----------------------------------------------------------------------------
function generateSequenceDiagram() {
  const width = 1350;
  const height = 1000;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <style>
    .bg { fill: #f8fafc; }
    .title { font-family: 'Segoe UI', Arial, sans-serif; font-size: 24px; font-weight: bold; fill: #0f172a; }
    .subtitle { font-family: 'Segoe UI', Arial, sans-serif; font-size: 14px; fill: #475569; }

    .participant-box { fill: #ffffff; stroke: #1e293b; stroke-width: 2; rx: 8; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.05)); }
    .participant-title { font-family: 'Segoe UI', Arial, sans-serif; font-size: 13px; font-weight: bold; fill: #0f172a; text-anchor: middle; }
    .participant-sub { font-family: 'Segoe UI', Arial, sans-serif; font-size: 10px; fill: #64748b; text-anchor: middle; }
    
    .lifeline { stroke: #94a3b8; stroke-width: 1.5; stroke-dasharray: 6 6; }
    .activation { fill: #e2e8f0; stroke: #475569; stroke-width: 1.5; }
    
    .msg-line { stroke: #1e293b; stroke-width: 1.8; marker-end: url(#arrow-sync); }
    .return-line { stroke: #2563eb; stroke-width: 1.5; stroke-dasharray: 4 4; marker-end: url(#arrow-async); }
    .msg-text { font-family: 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: 600; fill: #0f172a; }
    .return-text { font-family: 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: bold; fill: #2563eb; }
    
    .group-title { font-family: 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: bold; fill: #475569; }
  </style>

  <defs>
    <marker id="arrow-sync" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="#1e293b"/>
    </marker>
    <marker id="arrow-async" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="#2563eb"/>
    </marker>
  </defs>

  <rect width="${width}" height="${height}" class="bg" />

  <text x="50" y="45" class="title">Diagramme de Séquence (Sequence Diagram)</text>
  <text x="50" y="70" class="subtitle">Scénario: Déclaration de sinistre auto et mise à jour d'expertise par l'employé</text>

  <!-- PARTICIPANTS & LIFELINES -->
  <line x1="120" y1="140" x2="120" y2="940" class="lifeline" />
  <g transform="translate(30, 90)">
    <rect width="180" height="50" class="participant-box" />
    <text x="90" y="22" class="participant-title">: Assuré</text>
    <text x="90" y="38" class="participant-sub">Utilisateur web</text>
  </g>

  <line x1="380" y1="140" x2="380" y2="940" class="lifeline" />
  <g transform="translate(290, 90)">
    <rect width="180" height="50" class="participant-box" />
    <text x="90" y="22" class="participant-title">: Client React UI</text>
    <text x="90" y="38" class="participant-sub">Vite Single Page App</text>
  </g>

  <line x1="660" y1="140" x2="660" y2="940" class="lifeline" />
  <g transform="translate(570, 90)">
    <rect width="180" height="50" class="participant-box" />
    <text x="90" y="22" class="participant-title">: Express API Backend</text>
    <text x="90" y="38" class="participant-sub">server.ts / REST Router</text>
  </g>

  <line x1="940" y1="140" x2="940" y2="940" class="lifeline" />
  <g transform="translate(850, 90)">
    <rect width="180" height="50" class="participant-box" />
    <text x="90" y="22" class="participant-title">: BDD SQL</text>
    <text x="90" y="38" class="participant-sub">schema.sql (Tables)</text>
  </g>

  <line x1="1200" y1="140" x2="1200" y2="940" class="lifeline" />
  <g transform="translate(1110, 90)">
    <rect width="180" height="50" class="participant-box" />
    <text x="90" y="22" class="participant-title">: Employé</text>
    <text x="90" y="38" class="participant-sub">Gestionnaire</text>
  </g>

  <!-- ACTIVATION BARS -->
  <rect x="115" y="170" width="10" height="300" class="activation" />
  <rect x="375" y="175" width="10" height="290" class="activation" />
  <rect x="655" y="240" width="10" height="200" class="activation" />
  <rect x="935" y="270" width="10" height="150" class="activation" />

  <rect x="1195" y="520" width="10" height="380" class="activation" />
  <rect x="375" y="550" width="10" height="340" class="activation" />
  <rect x="655" y="580" width="10" height="290" class="activation" />
  <rect x="935" y="610" width="10" height="230" class="activation" />

  <!-- MESSAGES -->

  <!-- PHASE 1 -->
  <text x="50" y="160" class="group-title">PHASE 1 : Saisie et Soumission du Sinistre Automobile</text>

  <line x1="125" y1="180" x2="375" y2="180" class="msg-line" />
  <text x="140" y="175" class="msg-text">1: Remplit formulaire V1/V2, date, lieu &amp; téléverse photos</text>

  <line x1="385" y1="210" x2="450" y2="210" stroke="#1e293b" stroke-width="1.5" />
  <line x1="450" y1="210" x2="450" y2="230" stroke="#1e293b" stroke-width="1.5" />
  <line x1="450" y1="230" x2="385" y2="230" class="msg-line" />
  <text x="395" y="225" class="msg-text">2: Validation côté client (Champs requis)</text>

  <line x1="385" y1="250" x2="655" y2="250" class="msg-line" />
  <text x="400" y="245" class="msg-text">3: POST /api/claims (JSON)</text>

  <line x1="665" y1="280" x2="935" y2="280" class="msg-line" />
  <text x="680" y="275" class="msg-text">4: INSERT INTO claims, vehicles, claim_files</text>

  <line x1="935" y1="380" x2="665" y2="380" class="return-line" />
  <text x="680" y="375" class="return-text">5: OK (claim_id, claim_number: SIN-2026-000001)</text>

  <line x1="655" y1="410" x2="385" y2="410" class="return-line" />
  <text x="400" y="405" class="return-text">6: 201 Created { success: true, claim }</text>

  <line x1="375" y1="440" x2="125" y2="440" class="return-line" />
  <text x="140" y="435" class="return-text">7: Affichage écran de confirmation avec N° Dossier</text>


  <!-- PHASE 2 -->
  <text x="50" y="510" class="group-title">PHASE 2 : Traitement d'Expertise et Mise à Jour de Statut par l'Employé</text>

  <line x1="1195" y1="535" x2="385" y2="535" class="msg-line" />
  <text x="800" y="530" class="msg-text">8: Sélectionne le dossier attribué dans son espace</text>

  <line x1="385" y1="565" x2="655" y2="565" class="msg-line" />
  <text x="400" y="560" class="msg-text">9: GET /api/claims/:id</text>

  <line x1="665" y1="595" x2="935" y2="595" class="msg-line" />
  <text x="680" y="590" class="msg-text">10: SELECT FROM claims, vehicles, claim_files, notes</text>

  <line x1="935" y1="640" x2="665" y2="640" class="return-line" />
  <text x="680" y="635" class="return-text">11: Données complètes du sinistre</text>

  <line x1="655" y1="670" x2="385" y2="670" class="return-line" />
  <text x="400" y="665" class="return-text">12: 200 OK (Claim Details)</text>

  <line x1="1195" y1="710" x2="385" y2="710" class="msg-line" />
  <text x="750" y="705" class="msg-text">13: Saisit note d'expertise &amp; change statut "En cours d'expertise"</text>

  <line x1="385" y1="740" x2="655" y2="740" class="msg-line" />
  <text x="400" y="735" class="msg-text">14: PATCH /api/claims/:id/status { status, comment }</text>

  <line x1="665" y1="770" x2="935" y2="770" class="msg-line" />
  <text x="680" y="765" class="msg-text">15: UPDATE claims SET status &amp; INSERT INTO claim_status_history</text>

  <line x1="935" y1="810" x2="665" y2="810" class="return-line" />
  <text x="680" y="805" class="return-text">16: OK (Transaction validée)</text>

  <line x1="655" y1="840" x2="385" y2="840" class="return-line" />
  <text x="400" y="835" class="return-text">17: 200 OK { success: true }</text>

  <line x1="385" y1="870" x2="1195" y2="870" class="return-line" />
  <text x="750" y="865" class="return-text">18: Confirmation du nouveau statut et mise à jour de l'affichage</text>

  </svg>`;
}

// ----------------------------------------------------------------------------
// 5. DEPLOYMENT DIAGRAM
// ----------------------------------------------------------------------------
function generateDeploymentDiagram() {
  const width = 1350;
  const height = 900;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <style>
    .bg { fill: #f8fafc; }
    .title { font-family: 'Segoe UI', Arial, sans-serif; font-size: 24px; font-weight: bold; fill: #0f172a; }
    .subtitle { font-family: 'Segoe UI', Arial, sans-serif; font-size: 14px; fill: #475569; }

    .node-box { fill: #ffffff; stroke: #334155; stroke-width: 2; rx: 12; filter: drop-shadow(0 6px 12px rgba(0,0,0,0.06)); }
    .node-header { fill: #1e293b; rx: 10 10 0 0; }
    .node-title { font-family: 'Segoe UI', Arial, sans-serif; font-size: 15px; font-weight: bold; fill: #ffffff; }
    .node-stereotype { font-family: 'Segoe UI', Arial, sans-serif; font-size: 11px; font-style: italic; fill: #cbd5e1; }

    .art-box { fill: #f1f5f9; stroke: #64748b; stroke-width: 1.5; rx: 8; }
    .art-title { font-family: 'Segoe UI', Arial, sans-serif; font-size: 13px; font-weight: bold; fill: #0f172a; }
    .art-sub { font-family: 'Segoe UI', Arial, sans-serif; font-size: 11px; fill: #475569; }

    .conn-line { stroke: #2563eb; stroke-width: 2.2; }
    .conn-text { font-family: 'Segoe UI', Arial, sans-serif; font-size: 11px; font-weight: bold; fill: #1d4ed8; text-anchor: middle; }
    
    .protocol-badge { fill: #dbeafe; stroke: #3b82f6; stroke-width: 1; rx: 6; }
  </style>

  <rect width="${width}" height="${height}" class="bg" />

  <text x="50" y="45" class="title">Diagramme de Déploiement (Deployment Diagram)</text>
  <text x="50" y="70" class="subtitle">Architecture physique et logicielle de l'application full-stack SILIA</text>

  <!-- NODE 1: CLIENT -->
  <g transform="translate(60, 150)">
    <rect width="340" height="650" class="node-box" />
    <rect width="340" height="45" class="node-header" />
    <text x="20" y="20" class="node-stereotype">&lt;&lt;Device / Terminal Client&gt;&gt;</text>
    <text x="20" y="38" class="node-title">Poste Utilisateur / Navigateur Web</text>

    <g transform="translate(20, 70)">
      <rect width="300" height="150" class="art-box" />
      <text x="15" y="25" class="art-title">&lt;&lt;Execution Environment&gt;&gt;</text>
      <text x="15" y="45" class="art-title">Navigateur Web (Chrome, Firefox, Safari)</text>
      <text x="15" y="70" class="art-sub">• Rendu HTML5 / CSS3 (Tailwind CSS)</text>
      <text x="15" y="90" class="art-sub">• Moteur JavaScript V8</text>
      <text x="15" y="110" class="art-sub">• Stockage LocalStorage (Langue &amp; Session)</text>
      <text x="15" y="130" class="art-sub">• Gestion des formulaires &amp; uploads multipart</text>
    </g>

    <g transform="translate(20, 240)">
      <rect width="300" height="370" class="art-box" />
      <text x="15" y="25" class="art-title">&lt;&lt;Artifact / Web Application&gt;&gt;</text>
      <text x="15" y="45" class="art-title">Client React Single Page App (Vite Bundle)</text>
      <text x="15" y="75" class="art-sub">Composants UI :</text>
      <text x="25" y="95" class="art-sub">- Navbar, Footer, LanguageProvider (FR/AR)</text>
      <text x="25" y="115" class="art-sub">- AuthContext (Sessions Assuré/Emp/Admin)</text>
      <text x="25" y="135" class="art-sub">- Login.tsx / Register.tsx</text>
      <text x="25" y="155" class="art-sub">- NewClaim.tsx (Formulaire sinistre V1/V2)</text>
      <text x="25" y="175" class="art-sub">- UserClaims.tsx (Liste &amp; filtres)</text>
      <text x="25" y="195" class="art-sub">- ClaimDetail.tsx (Détail, photos, notes)</text>
      <text x="25" y="215" class="art-sub">- EmployeeSpace.tsx (Espace gestionnaire)</text>
      <text x="25" y="235" class="art-sub">- AdminSpace.tsx (Espace administration)</text>
      <text x="25" y="255" class="art-sub">- Interface utilisateur (React + Vite)</text>
      <text x="15" y="285" class="art-sub">Communication :</text>
      <text x="25" y="305" class="art-sub">- Fetch Client API (/lib/api.ts)</text>
      <text x="25" y="325" class="art-sub">- Envoi des requêtes HTTP JSON &amp; Multipart</text>
    </g>
  </g>

  <!-- NODE 2: APP SERVER -->
  <g transform="translate(500, 150)">
    <rect width="380" height="650" class="node-box" />
    <rect width="380" height="45" class="node-header" />
    <text x="20" y="20" class="node-stereotype">&lt;&lt;Execution Environment / Cloud Container&gt;&gt;</text>
    <text x="20" y="38" class="node-title">Serveur d'Application (Node.js / Express)</text>

    <g transform="translate(20, 70)">
      <rect width="340" height="550" class="art-box" />
      <text x="15" y="25" class="art-title">&lt;&lt;Runtime Environment&gt;&gt;</text>
      <text x="15" y="45" class="art-title">Node.js Runtime Engine (v20+)</text>

      <g transform="translate(15, 65)">
        <rect width="310" height="340" fill="#ffffff" stroke="#94a3b8" stroke-width="1" rx="6" />
        <text x="15" y="25" class="art-title">&lt;&lt;Web Service&gt;&gt; Express.js App (server.ts)</text>
        <text x="15" y="50" class="art-sub">Modules et Middleware API :</text>
        <text x="25" y="70" class="art-sub">• Router REST /api/*</text>
        <text x="25" y="90" class="art-sub">• Middleware Auth JWT / Bcrypt</text>
        <text x="25" y="110" class="art-sub">• Controller Auth : /api/auth/*</text>
        <text x="25" y="130" class="art-sub">• Controller Sinistres : /api/claims/*</text>
        <text x="25" y="150" class="art-sub">• Controller Employés : /api/employees/*</text>
        <text x="25" y="170" class="art-sub">• Controller Admin : /api/admin/*</text>
        <text x="25" y="190" class="art-sub">• Gestion des Uploads Multer (Photos/Docs)</text>
        <text x="15" y="220" class="art-sub">Sécurité &amp; Autorisations :</text>
        <text x="25" y="240" class="art-sub">• Mots de passe hashés par Bcrypt</text>
        <text x="25" y="260" class="art-sub">• RBAC (Contrôle d'accès basé sur les rôles)</text>
        <text x="25" y="280" class="art-sub">• Isolation des sessions Assuré / Emp / Admin</text>
      </g>

      <g transform="translate(15, 420)">
        <rect width="310" height="110" fill="#f8fafc" stroke="#94a3b8" stroke-width="1" rx="6" />
        <text x="15" y="22" class="art-title">&lt;&lt;FileSystem Storage&gt;&gt; Stockage Fichiers</text>
        <text x="15" y="45" class="art-sub">Dossier : /data/uploads/</text>
        <text x="15" y="65" class="art-sub">• Stockage physique des photos de véhicules</text>
        <text x="15" y="85" class="art-sub">• Stockage des constats amiables et documents PDF</text>
      </g>
    </g>
  </g>

  <!-- NODE 3: DATABASE -->
  <g transform="translate(970, 220)">
    <rect width="320" height="510" class="node-box" />
    <rect width="320" height="45" class="node-header" />
    <text x="20" y="20" class="node-stereotype">&lt;&lt;Database System&gt;&gt;</text>
    <text x="20" y="38" class="node-title">Serveur de Base de Données SQL</text>

    <g transform="translate(20, 70)">
      <rect width="280" height="410" class="art-box" />
      <text x="15" y="25" class="art-title">&lt;&lt;Database Engine&gt;&gt;</text>
      <text x="15" y="45" class="art-title">Engine SQL (SQLite + sql.js)</text>

      <text x="15" y="80" class="art-sub">Tables de la BDD (schema.sql) :</text>
      <text x="25" y="105" class="art-sub">1. users (Comptes assurés)</text>
      <text x="25" y="125" class="art-sub">2. employees (Comptes employés &amp; droits)</text>
      <text x="25" y="145" class="art-sub">3. admin (Comptes administrateurs)</text>
      <text x="25" y="165" class="art-sub">4. claims (Sinistres déclarés)</text>
      <text x="25" y="185" class="art-sub">5. vehicles (Véhicules V1 &amp; V2)</text>
      <text x="25" y="205" class="art-sub">6. claim_participants (Tiers impliqués)</text>
      <text x="25" y="225" class="art-sub">7. claim_files (Métadonnées photos/docs)</text>
      <text x="25" y="245" class="art-sub">8. claim_notes (Observations d'expertise)</text>
      <text x="25" y="265" class="art-sub">9. claim_status_history (Historique)</text>

      <text x="15" y="300" class="art-sub">Mécanismes d'intégrité :</text>
      <text x="25" y="325" class="art-sub">• Contraintes Clés Étrangères (FK)</text>
      <text x="25" y="345" class="art-sub">• Cascade DELETE / SET NULL</text>
      <text x="25" y="365" class="art-sub">• Index de recherche B-Tree</text>
      <text x="25" y="385" class="art-sub">• Contraintes d'unicité (Email, Matricule)</text>
    </g>
  </g>

  <!-- CONNECTIONS -->
  <line x1="400" y1="420" x2="500" y2="420" class="conn-line" />
  <g transform="translate(415, 385)">
    <rect width="70" height="26" class="protocol-badge" />
    <text x="35" y="17" class="conn-text">HTTPS / REST</text>
  </g>

  <line x1="880" y1="420" x2="970" y2="420" class="conn-line" />
  <g transform="translate(890, 385)">
    <rect width="70" height="26" class="protocol-badge" />
    <text x="35" y="17" class="conn-text">SQL / TCP</text>
  </g>

  </svg>`;
}

function createDrawioXml(svgContent, diagramName) {
  const escapedSvg = svgContent
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  return `<mxfile host="app.diagrams.net" modified="${new Date().toISOString()}" agent="SILIA UML Generator" version="21.0.0">
  <diagram id="SILIA-${diagramName}" name="${diagramName}">
    <mxGraphModel dx="1200" dy="800" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1400" pageHeight="1000" math="0" shadow="0">
      <root>
        <mxCell id="0" />
        <mxCell id="1" parent="0" />
        <mxCell id="2" value="" style="shape=image;verticalLabelPosition=bottom;labelBackgroundColor=default;verticalAlign=top;aspect=fixed;image=data:image/svg+xml,${escapedSvg};" vertex="1" parent="1">
          <mxGeometry x="20" y="20" width="1300" height="900" as="geometry" />
        </mxCell>
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>`;
}

async function buildAll() {
  console.log('Generating UML Diagrams for SILIA Project...');

  const diagrams = [
    { name: 'use-case', gen: generateUseCaseDiagram },
    { name: 'activity', gen: generateActivityDiagram },
    { name: 'class-diagram', gen: generateClassDiagram },
    { name: 'sequence', gen: generateSequenceDiagram },
    { name: 'deployment', gen: generateDeploymentDiagram }
  ];

  for (const d of diagrams) {
    const svgStr = d.gen();
    const svgPath = path.join(outputDir, `${d.name}.svg`);
    const pngPath = path.join(outputDir, `${d.name}.png`);
    const drawioPath = path.join(outputDir, `${d.name}.drawio`);

    fs.writeFileSync(svgPath, svgStr, 'utf8');
    console.log(`Generated SVG: ${svgPath}`);

    await svgToPng(svgStr, pngPath);

    const drawioXml = createDrawioXml(svgStr, d.name);
    fs.writeFileSync(drawioPath, drawioXml, 'utf8');
    console.log(`Generated Draw.io: ${drawioPath}`);
  }

  console.log('All UML diagrams generated successfully in /docs/uml/');
}

buildAll().catch(err => {
  console.error('Error generating diagrams:', err);
  process.exit(1);
});
