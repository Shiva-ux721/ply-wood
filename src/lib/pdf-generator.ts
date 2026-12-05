import { jsPDF } from 'jspdf';
import type { GuideItem, ProductItem, SiteSettings } from '../types/store.ts';

export function downloadGuidePdf(guide: GuideItem, settings: SiteSettings) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;
  let y = 56;

  doc.setFillColor(59, 38, 24);
  doc.rect(0, 0, pageWidth, 84, 'F');

  doc.setTextColor(250, 248, 245);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(settings.businessName, margin, 38);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Architectural Wood & Plywood Specification Guide', margin, 58);

  y = 118;
  doc.setTextColor(28, 27, 24);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  const titleLines = doc.splitTextToSize(guide.title, maxWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 24 + 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(92, 82, 72);
  const summaryLines = doc.splitTextToSize(guide.summary, maxWidth);
  doc.text(summaryLines, margin, y);
  y += summaryLines.length * 16 + 18;

  doc.setDrawColor(226, 217, 204);
  doc.line(margin, y, pageWidth - margin, y);
  y += 22;

  doc.setTextColor(28, 27, 24);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  const bodyLines = doc.splitTextToSize(guide.contentBody, maxWidth);
  for (const line of bodyLines) {
    if (y > 760) {
      doc.addPage();
      y = 56;
    }
    doc.text(line, margin, y);
    y += 15;
  }

  y = Math.min(790, y + 28);
  doc.setDrawColor(226, 217, 204);
  doc.line(margin, y - 12, pageWidth - margin, y - 12);
  doc.setFontSize(9);
  doc.setTextColor(110, 100, 90);
  doc.text(
    `${settings.businessName} | ${settings.phoneNumber} | ${settings.emailAddress}`,
    margin,
    y
  );

  doc.save(`${guide.slug}.pdf`);
}

export function downloadProductBrochurePdf(
  product: ProductItem,
  settings: SiteSettings
) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;

  doc.setFillColor(31, 77, 54);
  doc.rect(0, 0, pageWidth, 82, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(settings.businessName, margin, 38);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Product Technical Specification Sheet', margin, 58);

  let y = 116;
  doc.setTextColor(28, 27, 24);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  const nameLines = doc.splitTextToSize(product.name, maxWidth);
  doc.text(nameLines, margin, y);
  y += nameLines.length * 22 + 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(92, 82, 72);
  doc.text(
    `${product.brandName} · ${product.categoryName} · ${product.grade} · Indicative ${settings.currencySymbol}${product.pricePerUnit} ${product.priceUnit}`,
    margin,
    y
  );
  y += 24;

  const specs: [string, string][] = [
    ['Available Thicknesses', product.thicknesses.join(', ')],
    ['Sheet Dimensions', product.dimensions.join(', ')],
    ['Core Material', product.coreMaterial],
    ['Surface Finish', product.surfaceFinish],
    ['Moisture Resistance', product.moistureResistance],
    ['Strength Characteristics', product.strengthRating],
    ['Availability', product.availability],
    ['Recommended Applications', product.applications.join(', ')],
    ['Verified Certifications', product.certifications.join('; ') || 'Refer to batch documentation'],
  ];

  doc.setFontSize(10);
  for (const [label, value] of specs) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(59, 38, 24);
    doc.text(`${label}:`, margin, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(28, 27, 24);
    const valLines = doc.splitTextToSize(value, maxWidth - 150);
    doc.text(valLines, margin + 150, y);
    y += Math.max(18, valLines.length * 14 + 6);
  }

  y += 10;
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(59, 38, 24);
  doc.text('Durability & Engineering Notes:', margin, y);
  y += 16;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(28, 27, 24);
  const durLines = doc.splitTextToSize(
    `${product.durabilityInfo}\n\nInstallation & Handling: ${product.installationNotes}\n\n${product.brochureContent || ''}`,
    maxWidth
  );
  doc.text(durLines, margin, y);
  y += durLines.length * 14 + 24;

  doc.setFontSize(8.5);
  doc.setTextColor(110, 100, 90);
  const disclaimer = doc.splitTextToSize(
    `Disclaimer: Actual performance depends on verified grade, batch certification, manufacturing quality, edge sealing, and intended use. Contact ${settings.businessName} (${settings.phoneNumber}) for current project quotes.`,
    maxWidth
  );
  doc.text(disclaimer, margin, Math.min(770, y));

  doc.save(`${product.slug}-datasheet.pdf`);
}
