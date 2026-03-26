// ==========================================
// GUEMAR SARL - PDF Export
// BC, BL, Devis, Facture - Format A4 propre
// ==========================================

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Invoice, DocumentType } from '../types';
import { GUEMAR_INFO } from '../types';

const BLUE = { r: 0, g: 71, b: 133 };
const DARK = { r: 33, g: 33, b: 33 };
const GRAY = { r: 107, g: 114, b: 128 };

const fmt = (n: number) => new Intl.NumberFormat('fr-FR').format(n);

const fmtDate = (s: string): string => {
  try {
    return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(s));
  } catch { return s; }
};

const DOC_TITLES: Record<DocumentType, string> = {
  bon_commande: 'BON DE COMMANDE',
  bon_livraison: 'BON DE LIVRAISON',
  devis: 'DEVIS',
  facture: 'FACTURE',
};

function drawLogo(doc: jsPDF, x: number, y: number, size: number) {
  doc.setFillColor(BLUE.r, BLUE.g, BLUE.b);
  doc.circle(x + size / 2, y + size / 2, size / 2, 'F');
  const innerSize = size * 0.45;
  const innerX = x + (size - innerSize) / 2 + innerSize * 0.1;
  const innerY = y + (size - innerSize) / 2;
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(innerX, innerY, innerSize, innerSize, 1.5, 1.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(size * 0.55);
  doc.setTextColor(0, 140, 70);
  doc.text('G', x + size / 2 + 0.5, y + size / 2 + size * 0.18, { align: 'center' });
}

function buildPDF(invoice: Invoice): jsPDF {
  const doc = new jsPDF('p', 'mm', 'a4');
  const W = 210;
  const H = 297;
  const M = 15;
  let y = M;

  // ===== LOGO CENTRÉ =====
  drawLogo(doc, W / 2 - 7, y, 14);
  y += 17;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(BLUE.r, BLUE.g, BLUE.b);
  doc.text('GUEMAR', W / 2 + 1, y, { align: 'center' });
  doc.setFontSize(7);
  doc.setTextColor(GRAY.r, GRAY.g, GRAY.b);
  doc.text('SARL', W / 2 + 16, y);
  y += 7;

  // ===== TITRE + DATE =====
  const title = DOC_TITLES[invoice.type];
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(DARK.r, DARK.g, DARK.b);
  doc.text(title, M, y);

  // Date cadre à droite
  doc.setDrawColor(DARK.r, DARK.g, DARK.b);
  doc.setLineWidth(0.4);
  doc.roundedRect(W - M - 32, y - 7, 32, 9, 1, 1, 'S');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(fmtDate(invoice.date), W - M - 16, y - 1, { align: 'center' });

  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`n° ${invoice.number}`, M, y);
  y += 8;

  // ===== INFOS GUEMAR (gauche) =====
  const infoStartY = y;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(DARK.r, DARK.g, DARK.b);
  doc.text('GUEMAR SARL', M, y); y += 4;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(GRAY.r, GRAY.g, GRAY.b);
  doc.text(GUEMAR_INFO.address, M, y); y += 3.5;
  doc.text(`Tél/WhatsApp : ${GUEMAR_INFO.phone}`, M, y); y += 3.5;
  doc.text(`E-mail : ${GUEMAR_INFO.email}`, M, y); y += 3.5;
  doc.text(`RCCM : ${GUEMAR_INFO.rccm}`, M, y); y += 3.5;
  doc.text(`NINA : ${GUEMAR_INFO.nina}`, M, y);

  // ===== CLIENT (droite) =====
  const cX = W / 2 + 10;
  let cy = infoStartY;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(DARK.r, DARK.g, DARK.b);
  doc.text('CLIENT', cX, cy); cy += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(GRAY.r, GRAY.g, GRAY.b);

  // Tronquer les textes longs pour ne pas dépasser
  const maxClientW = W - M - cX;
  const clientLines = [
    `Nom/Société : ${invoice.clientName || ''}`,
    `Téléphone : ${invoice.clientPhone || '—'}`,
    `Adresse : ${invoice.clientAddress || '—'}`,
    `NIF : ${invoice.clientNIF || '—'}`,
  ];
  clientLines.forEach(line => {
    const truncated = doc.splitTextToSize(line, maxClientW);
    doc.text(truncated[0], cX, cy);
    cy += 3.5;
  });

  if (invoice.type === 'bon_livraison' && invoice.orderReference) {
    cy += 1;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(BLUE.r, BLUE.g, BLUE.b);
    doc.text(`Réf. Commande : ${invoice.orderReference}`, cX, cy);
  }

  y += 10;

  // ===== TABLEAU =====
  const tableHead = [['DESCRIPTION', 'PRIX', 'QTÉ', 'TOTAL']];
  const tableBody = invoice.items.map(item => [
    item.description,
    fmt(item.unitPrice),
    `${item.quantity}${item.unit ? ' ' + item.unit : ''}`,
    fmt(item.total),
  ]);

  while (tableBody.length < 6) {
    tableBody.push(['', '', '', '']);
  }

  autoTable(doc, {
    startY: y,
    head: tableHead,
    body: tableBody,
    margin: { left: M, right: M },
    tableWidth: W - 2 * M,
    styles: {
      fontSize: 8,
      cellPadding: { top: 3, bottom: 3, left: 3, right: 3 },
      textColor: [DARK.r, DARK.g, DARK.b],
      lineColor: [200, 200, 200],
      lineWidth: 0.2,
      overflow: 'linebreak',
    },
    headStyles: {
      fillColor: [BLUE.r, BLUE.g, BLUE.b],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
      halign: 'center',
    },
    columnStyles: {
      0: { cellWidth: 80, halign: 'left' },
      1: { cellWidth: 30, halign: 'right' },
      2: { cellWidth: 25, halign: 'center' },
      3: { cellWidth: 30, halign: 'right', fontStyle: 'bold' },
    },
    theme: 'grid',
  });

  y = (doc as any).lastAutoTable?.finalY ?? y + 50;
  y += 6;

  // ===== TOTAUX =====
  const totX = W / 2 + 20;
  const valX = W - M;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(DARK.r, DARK.g, DARK.b);
  doc.text('Sous total :', totX, y);
  doc.text(fmt(invoice.subTotal) + ' FCFA', valX, y, { align: 'right' });

  y += 6;
  doc.text('TVA :', totX, y);
  doc.setFont('helvetica', 'normal');
  doc.text(invoice.taxRate > 0 ? `${invoice.taxRate}%` : '—', valX, y, { align: 'right' });

  // Barre TOTAL
  y += 5;
  const barW = valX - totX + 10;
  doc.setFillColor(BLUE.r, BLUE.g, BLUE.b);
  doc.roundedRect(totX - 5, y - 3, barW, 9, 1, 1, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text('TOTAL :', totX, y + 3);
  doc.text(fmt(invoice.total) + ' FCFA', valX, y + 3, { align: 'right' });

  y += 14;

  // ===== PAIEMENT (Facture/Devis) =====
  if (invoice.type === 'facture' || invoice.type === 'devis') {
    // Vérifier qu'on ne dépasse pas la page
    if (y > H - 65) { doc.addPage(); y = M; }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(DARK.r, DARK.g, DARK.b);
    doc.text("Paiement à l'ordre de GUEMAR SARL", M, y);
    y += 4;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(GRAY.r, GRAY.g, GRAY.b);

    const methods = [
      { label: 'Espèces', checked: invoice.paymentMethod === 'especes' },
      { label: `Orange Money : ${GUEMAR_INFO.orangeMoney}`, checked: invoice.paymentMethod === 'orange_money' },
      { label: 'Virement bancaire', checked: invoice.paymentMethod === 'virement' },
    ];

    methods.forEach(m => {
      doc.setDrawColor(GRAY.r, GRAY.g, GRAY.b);
      doc.setLineWidth(0.2);
      doc.rect(M, y - 2.5, 3, 3, 'S');
      if (m.checked) {
        doc.setFillColor(BLUE.r, BLUE.g, BLUE.b);
        doc.rect(M + 0.4, y - 2.1, 2.2, 2.2, 'F');
      }
      doc.text(m.label, M + 5, y);
      y += 4.5;
    });

    y += 2;
    doc.setDrawColor(DARK.r, DARK.g, DARK.b);
    doc.setLineWidth(0.3);
    doc.line(M, y, W - M, y);
    y += 4;

    doc.setFontSize(6);
    doc.setTextColor(GRAY.r, GRAY.g, GRAY.b);
    ['DÉLAI DE PAIEMENT MAXIMUM : 3 JOURS',
     'FACTURE ÉTABLIE SELON ACCORD / MANDAT ENTRE LES PARTIES',
     "MERCI D'INDIQUER LE N° DE FACTURE LORS DU PAIEMENT",
    ].forEach(m => { doc.text('• ' + m, M, y); y += 3.5; });
  }

  // ===== BL: Signatures =====
  if (invoice.type === 'bon_livraison') {
    if (y > H - 50) { doc.addPage(); y = M; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(DARK.r, DARK.g, DARK.b);
    if (invoice.deliveryAddress) { doc.text(`Adresse de livraison : ${invoice.deliveryAddress}`, M, y); y += 4; }
    if (invoice.deliveryDate) { doc.text(`Date de livraison : ${fmtDate(invoice.deliveryDate)}`, M, y); y += 4; }
    y += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(GRAY.r, GRAY.g, GRAY.b);
    doc.text('Signature du livreur :', M, y);
    doc.text('Signature du réceptionnaire :', W / 2 + 10, y);
    doc.setLineWidth(0.2);
    doc.line(M, y + 12, M + 55, y + 12);
    doc.line(W / 2 + 10, y + 12, W - M, y + 12);
  }

  // ===== BC: Signature =====
  if (invoice.type === 'bon_commande') {
    if (y > H - 50) { doc.addPage(); y = M; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(DARK.r, DARK.g, DARK.b);
    if (invoice.deliveryDate) { doc.text(`Date souhaitée : ${fmtDate(invoice.deliveryDate)}`, M, y); y += 4; }
    if (invoice.deliveryAddress) { doc.text(`Lieu : ${invoice.deliveryAddress}`, M, y); y += 4; }
    y += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('Signature et cachet :', M, y);
    doc.line(M, y + 12, M + 55, y + 12);
  }

  // ===== NOTES =====
  if (invoice.notes) {
    const ny = Math.min(y + 8, H - 30);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7);
    doc.setTextColor(GRAY.r, GRAY.g, GRAY.b);
    doc.text('Notes : ' + invoice.notes, M, ny, { maxWidth: W - 2 * M });
  }

  // ===== PIED DE PAGE =====
  const fY = H - 10;
  doc.setDrawColor(BLUE.r, BLUE.g, BLUE.b);
  doc.setLineWidth(0.6);
  doc.line(M, fY - 3, W - M, fY - 3);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6);
  doc.setTextColor(GRAY.r, GRAY.g, GRAY.b);
  doc.text(
    `${GUEMAR_INFO.name} | ${GUEMAR_INFO.address} | Tél: ${GUEMAR_INFO.phone} | ${GUEMAR_INFO.email} | RCCM: ${GUEMAR_INFO.rccm} | NINA: ${GUEMAR_INFO.nina}`,
    W / 2, fY, { align: 'center' }
  );

  return doc;
}

export function generateInvoicePDF(invoice: Invoice): void {
  const doc = buildPDF(invoice);
  doc.save(`${invoice.number}.pdf`);
}

export function generateInvoicePDFBlob(invoice: Invoice): Blob {
  const doc = buildPDF(invoice);
  return doc.output('blob');
}

export function previewInvoicePDF(invoice: Invoice): void {
  const doc = buildPDF(invoice);
  const blob = doc.output('blob');
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank');
}
