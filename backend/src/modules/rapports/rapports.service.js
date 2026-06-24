const pool = require('../../config/db');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');

// ── Couleurs ──────────────────────────────────────────
const MARINE   = '#1a2744';
const OR       = '#c9a84c';
const GRIS_BG  = '#f0f2f8';
const GRIS_TXT = '#5a6a8a';
const ROUGE    = '#c0392b';
const BLANC    = '#ffffff';

// ── Dimensions A4 ─────────────────────────────────────
const M_LEFT   = 40;
const M_RIGHT  = 40;
const PAGE_W   = 595;
const UTIL_W   = PAGE_W - M_LEFT - M_RIGHT; // 515 pts

// ── Colonnes inventaire ───────────────────────────────
const COLS = [
  { key: 'reference',    label: 'Référence',    x: M_LEFT,       w: 70  },
  { key: 'nom',          label: 'Nom',          x: M_LEFT + 70,  w: 130 },
  { key: 'categorie',    label: 'Catégorie',    x: M_LEFT + 200, w: 90  },
  { key: 'etat',         label: 'État',         x: M_LEFT + 290, w: 70  },
  { key: 'quantite',     label: 'Qté',          x: M_LEFT + 360, w: 35  },
  { key: 'quantite_min', label: 'Min',          x: M_LEFT + 395, w: 35  },
  { key: 'localisation', label: 'Localisation', x: M_LEFT + 430, w: 85  },
];

const ROW_H      = 18;
const HEADER_H   = 20;
const FOOTER_H   = 30;
const PAGE_H     = 842;
const CONTENT_MAX = PAGE_H - M_RIGHT - FOOTER_H;

// ── Labels état ───────────────────────────────────────
const ETAT_LABEL = {
  neuf:         'Neuf',
  bon_etat:     'Bon état',
  use:          'Usé',
  en_panne:     'En panne',
  hors_service: 'Hors service',
};

// ── Helpers PDF ───────────────────────────────────────

const drawFooter = (doc, pageNum, totalPages) => {
  const y = PAGE_H - FOOTER_H;
  doc.save();
  doc.moveTo(M_LEFT, y).lineTo(PAGE_W - M_RIGHT, y)
     .strokeColor('#dddddd').lineWidth(0.5).stroke();
  doc.fontSize(8).fillColor(GRIS_TXT).font('Helvetica');
  doc.text(
    `Oratorio Don Bosco — Fianarantsoa`,
    M_LEFT, y + 8,
    { width: UTIL_W / 2 }
  );
  doc.text(
    `Page ${pageNum} / ${totalPages}`,
    M_LEFT, y + 8,
    { width: UTIL_W, align: 'right' }
  );
  doc.restore();
};

const drawTableHeader = (doc, y) => {
  // Fond header marine
  doc.save();
  doc.rect(M_LEFT, y, UTIL_W, HEADER_H).fill(MARINE);

  // Labels colonnes
  doc.fontSize(8).font('Helvetica-Bold').fillColor(BLANC);
  COLS.forEach(col => {
    doc.text(
      col.label,
      col.x + 4,
      y + 6,
      { width: col.w - 8, ellipsis: true }
    );
  });
  doc.restore();

  return y + HEADER_H;
};

const drawTableRow = (doc, row, y, isAlternate, isAlert) => {
  doc.save();

  // Fond ligne
  const bg = isAlert ? '#fff5f5' : (isAlternate ? GRIS_BG : BLANC);
  doc.rect(M_LEFT, y, UTIL_W, ROW_H).fill(bg);

  // Bordure basse légère
  doc.moveTo(M_LEFT, y + ROW_H)
     .lineTo(M_LEFT + UTIL_W, y + ROW_H)
     .strokeColor('#e8eaf0').lineWidth(0.3).stroke();

  // Contenu cellules
  doc.fontSize(8).font('Helvetica');

  COLS.forEach(col => {
    let val = row[col.key] ?? '—';

    // Tronquer si nécessaire
    if (col.key === 'nom' && val.length > 22)
      val = val.substring(0, 22) + '…';
    if (col.key === 'localisation' && val.length > 14)
      val = val.substring(0, 14) + '…';
    if (col.key === 'etat')
      val = ETAT_LABEL[val] || val;

    // Couleur spéciale pour quantité faible
    if (col.key === 'quantite' && row.quantite <= row.quantite_min) {
      doc.fillColor(ROUGE).font('Helvetica-Bold');
    } else {
      doc.fillColor('#2c2c2c').font('Helvetica');
    }

    doc.text(
      String(val),
      col.x + 4,
      y + 5,
      { width: col.w - 8, ellipsis: true }
    );
  });

  doc.restore();
  return y + ROW_H;
};

// ── Requêtes DB ───────────────────────────────────────

const getInventaire = async (filters = {}) => {
  let query = `
    SELECT m.reference, m.nom, m.etat, m.quantite,
           m.quantite_min, m.localisation,
           c.nom AS categorie, d.nom AS domaine
    FROM materiels m
    LEFT JOIN categories c ON m.categorie_id = c.id
    LEFT JOIN domaines d ON c.domaine_id = d.id
    WHERE 1=1
  `;
  const params = [];
  let i = 1;
  if (filters.domaine_id) {
    query += ` AND d.id = $${i++}`;
    params.push(filters.domaine_id);
  }
  query += ` ORDER BY d.nom, c.nom, m.nom`;
  const result = await pool.query(query, params);
  return result.rows;
};

const getMouvements = async (filters = {}) => {
  let query = `
    SELECT mv.type, mv.quantite, mv.motif, mv.date_mouvement,
           m.nom AS materiel, m.reference,
           u.nom AS user_nom, u.prenom AS user_prenom
    FROM mouvements mv
    LEFT JOIN materiels m ON mv.materiel_id = m.id
    LEFT JOIN users u ON mv.user_id = u.id
    WHERE 1=1
  `;
  const params = [];
  let i = 1;
  if (filters.date_debut) {
    query += ` AND mv.date_mouvement >= $${i++}`;
    params.push(filters.date_debut);
  }
  if (filters.date_fin) {
    query += ` AND mv.date_mouvement <= $${i++}`;
    params.push(filters.date_fin);
  }
  query += ` ORDER BY mv.date_mouvement DESC`;
  const result = await pool.query(query, params);
  return result.rows;
};

// ── Export PDF ────────────────────────────────────────

const exportPDF = async (res, filters) => {
  const data = await getInventaire(filters);

  // Grouper par domaine
  const grouped = {};
  data.forEach(item => {
    const d = item.domaine || 'Sans domaine';
    if (!grouped[d]) grouped[d] = [];
    grouped[d].push(item);
  });

  // Estimer le nombre de pages
  let estimatedRows = data.length + Object.keys(grouped).length * 3;
  const rowsPerPage = Math.floor((CONTENT_MAX - 160) / ROW_H);
  const estimatedPages = Math.max(1, Math.ceil(estimatedRows / rowsPerPage));

  const doc = new PDFDocument({
    size: 'A4',
    margin: 0,
    bufferPages: true,
    info: {
      Title: 'Inventaire — Oratorio Don Bosco',
      Author: 'Système de gestion Don Bosco',
      Subject: 'Rapport d\'inventaire',
    }
  });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename=inventaire_donbosco.pdf');
  res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
  doc.pipe(res);

  let pageNum = 1;

  const drawPageHeader = (isFirst = false) => {
    if (isFirst) {
      // ── Bandeau titre ──────────────────────────────
      doc.rect(0, 0, PAGE_W, 80).fill(MARINE);

      doc.fontSize(16).font('Helvetica-Bold').fillColor(BLANC);
      doc.text('ORATORIO DON BOSCO', M_LEFT, 18, { width: UTIL_W, align: 'center' });

      doc.fontSize(11).font('Helvetica').fillColor(OR);
      doc.text('Rapport d\'inventaire des matériels', M_LEFT, 40, { width: UTIL_W, align: 'center' });

      doc.fontSize(8).fillColor('#aabbcc');
      doc.text(
        `Généré le ${new Date().toLocaleDateString('fr-FR', {
          weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'
        })}`,
        M_LEFT, 60, { width: UTIL_W, align: 'center' }
      );

      // ── Bloc résumé ────────────────────────────────
      const resumeY = 95;
      doc.rect(M_LEFT, resumeY, UTIL_W, 44).fill(GRIS_BG);
      doc.rect(M_LEFT, resumeY, 3, 44).fill(OR);

      const alertes = data.filter(d => d.quantite <= d.quantite_min).length;
      const enPanne = data.filter(d => d.etat === 'en_panne' || d.etat === 'hors_service').length;
      const domaines = Object.keys(grouped).length;

      doc.fontSize(9).font('Helvetica-Bold').fillColor(MARINE);
      doc.text(`${data.length} matériels`, M_LEFT + 16, resumeY + 8);
      doc.text(`${domaines} domaines`, M_LEFT + 16, resumeY + 22);

      doc.font('Helvetica').fillColor(GRIS_TXT);
      doc.text(
        `${alertes} alerte${alertes > 1 ? 's' : ''} stock faible  ·  ${enPanne} en panne / hors service`,
        M_LEFT + 120, resumeY + 15
      );

      return resumeY + 44 + 16;
    } else {
      // En-tête pages suivantes
      doc.rect(0, 0, PAGE_W, 36).fill(MARINE);
      doc.fontSize(9).font('Helvetica-Bold').fillColor(BLANC);
      doc.text('Oratorio Don Bosco — Inventaire des matériels', M_LEFT, 14, {
        width: UTIL_W / 2
      });
      doc.fontSize(8).font('Helvetica').fillColor('#aabbcc');
      doc.text(
        new Date().toLocaleDateString('fr-FR'),
        M_LEFT, 14,
        { width: UTIL_W, align: 'right' }
      );
      return 50;
    }
  };

  // ── Première page ──────────────────────────────────
  let y = drawPageHeader(true);

  // ── Contenu par domaine ────────────────────────────
  for (const [domaine, items] of Object.entries(grouped)) {

    // Titre domaine — vérifier saut de page
    if (y + 30 + HEADER_H > CONTENT_MAX) {
      drawFooter(doc, pageNum, '?');
      doc.addPage();
      pageNum++;
      y = drawPageHeader(false);
    }

    // Titre domaine
    doc.save();
    doc.rect(M_LEFT, y, UTIL_W, 22).fill('#eef0f8');
    doc.rect(M_LEFT, y, 4, 22).fill(MARINE);
    doc.fontSize(9).font('Helvetica-Bold').fillColor(MARINE);
    doc.text(
      `${domaine.toUpperCase()}  —  ${items.length} matériel${items.length > 1 ? 's' : ''}`,
      M_LEFT + 12, y + 7
    );
    doc.restore();
    y += 26;

    // En-tête tableau
    y = drawTableHeader(doc, y);

    // Lignes
    items.forEach((item, idx) => {
      if (y + ROW_H > CONTENT_MAX) {
        drawFooter(doc, pageNum, '?');
        doc.addPage();
        pageNum++;
        y = drawPageHeader(false);
        y = drawTableHeader(doc, y);
      }

      const isAlert = item.quantite <= item.quantite_min;
      y = drawTableRow(doc, item, y, idx % 2 !== 0, isAlert);
    });

    y += 14; // espace entre domaines
  }

  // ── Légende ────────────────────────────────────────
  if (y + 40 > CONTENT_MAX) {
    drawFooter(doc, pageNum, '?');
    doc.addPage();
    pageNum++;
    y = drawPageHeader(false);
  }

  doc.save();
  doc.rect(M_LEFT, y, UTIL_W, 28).fill('#fff9f0');
  doc.rect(M_LEFT, y, 3, 28).fill(ROUGE);
  doc.fontSize(8).font('Helvetica-Bold').fillColor(ROUGE);
  doc.text('Légende :', M_LEFT + 10, y + 6);
  doc.font('Helvetica').fillColor('#666666');
  doc.text(
    'La quantité en rouge indique un stock inférieur ou égal au seuil minimum défini.',
    M_LEFT + 55, y + 6, { width: 380 }
  );
  doc.text(
    'Les lignes sur fond rosé signalent les matériels nécessitant un réapprovisionnement.',
    M_LEFT + 55, y + 17, { width: 380 }
  );
  doc.restore();

  // ── Pieds de page finaux ───────────────────────────
  const totalPages = doc.bufferedPageRange().count;
  for (let p = 0; p < totalPages; p++) {
    doc.switchToPage(p);
    drawFooter(doc, p + 1, totalPages);
  }

  doc.end();
};

// ── Export Excel ──────────────────────────────────────

const exportExcel = async (res, filters) => {
  const data = await getInventaire(filters);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Système Don Bosco';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet('Inventaire', {
    pageSetup: {
      paperSize: 9,
      orientation: 'landscape',
      fitToPage: true,
      fitToWidth: 1,
    },
    views: [{ state: 'frozen', ySplit: 4 }]
  });

  // Titre
  sheet.mergeCells('A1:H1');
  const titleCell = sheet.getCell('A1');
  titleCell.value = 'Inventaire des Matériels — Oratorio Don Bosco';
  titleCell.font = { bold: true, size: 14, color: { argb: 'FF1a2744' } };
  titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFf0f2f8' } };
  sheet.getRow(1).height = 28;

  // Sous-titre
  sheet.mergeCells('A2:H2');
  const subCell = sheet.getCell('A2');
  subCell.value = `Généré le : ${new Date().toLocaleDateString('fr-FR', {
    day: '2-digit', month: 'long', year: 'numeric'
  })}  ·  ${data.length} matériels`;
  subCell.font = { italic: true, size: 9, color: { argb: 'FF5a6a8a' } };
  subCell.alignment = { horizontal: 'center' };
  sheet.getRow(2).height = 18;

  sheet.addRow([]);

  // Colonnes
  sheet.columns = [
    { key: 'reference',    width: 14 },
    { key: 'nom',          width: 28 },
    { key: 'categorie',    width: 18 },
    { key: 'domaine',      width: 16 },
    { key: 'etat',         width: 14 },
    { key: 'quantite',     width: 10 },
    { key: 'quantite_min', width: 10 },
    { key: 'localisation', width: 22 },
  ];

  // En-têtes
  const headerRow = sheet.addRow([
    'Référence', 'Nom', 'Catégorie', 'Domaine',
    'État', 'Quantité', 'Minimum', 'Localisation'
  ]);
  headerRow.height = 22;
  headerRow.eachCell(cell => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1a2744' } };
    cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: false };
    cell.border = {
      bottom: { style: 'medium', color: { argb: 'FFc9a84c' } }
    };
  });

  // Données
  const grouped = {};
  data.forEach(item => {
    const d = item.domaine || 'Sans domaine';
    if (!grouped[d]) grouped[d] = [];
    grouped[d].push(item);
  });

  for (const [domaine, items] of Object.entries(grouped)) {
    // Ligne titre domaine
    const domRow = sheet.addRow([`▸ ${domaine}`, '', '', '', '', '', '', '']);
    sheet.mergeCells(`A${domRow.number}:H${domRow.number}`);
    domRow.getCell(1).font = { bold: true, size: 10, color: { argb: 'FF1a2744' } };
    domRow.getCell(1).fill = {
      type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFe8eaf5' }
    };
    domRow.getCell(1).alignment = { indent: 1 };
    domRow.height = 18;

    items.forEach((item, idx) => {
      const row = sheet.addRow({
        reference:    item.reference,
        nom:          item.nom,
        categorie:    item.categorie || '—',
        domaine:      item.domaine   || '—',
        etat:         ETAT_LABEL[item.etat] || item.etat,
        quantite:     item.quantite,
        quantite_min: item.quantite_min,
        localisation: item.localisation || '—',
      });
      row.height = 16;

      const bgColor = idx % 2 === 0 ? 'FFFFFFFF' : 'FFF8F9FC';
      row.eachCell(cell => {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgColor } };
        cell.border = {
          bottom: { style: 'hair', color: { argb: 'FFE2E6F0' } }
        };
        cell.alignment = { vertical: 'middle' };
      });

      // Stock faible — rouge + gras
      if (item.quantite <= item.quantite_min) {
        row.getCell('quantite').font = { bold: true, color: { argb: 'FFC0392B' } };
        row.getCell('quantite').fill = {
          type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF5F5' }
        };
      }
    });
  }

  // Filtre auto
  sheet.autoFilter = {
    from: { row: 4, column: 1 },
    to:   { row: 4 + data.length + Object.keys(grouped).length, column: 8 }
  };

  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
  res.setHeader('Content-Disposition', 'attachment; filename=inventaire_donbosco.xlsx');
  res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');

  await workbook.xlsx.write(res);
  res.end();
};

module.exports = { getInventaire, getMouvements, exportPDF, exportExcel };