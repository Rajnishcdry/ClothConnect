// frontend/src/utils/generateCertificate.js
import { jsPDF } from 'jspdf';

// ─────────────────────────────────────────────
// Generate Donor Certificate
// Called when donation status is Delivered
// ─────────────────────────────────────────────
export const generateDonorCertificate = (donorName, donationTitle, deliveredDate) => {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // ── Background ──
  doc.setFillColor(248, 245, 255); // Light purple background
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // ── Outer Border ──
  doc.setDrawColor(124, 58, 237); // Purple
  doc.setLineWidth(3);
  doc.rect(10, 10, pageWidth - 20, pageHeight - 20);

  // ── Inner Border ──
  doc.setDrawColor(167, 139, 250); // Light purple
  doc.setLineWidth(1);
  doc.rect(14, 14, pageWidth - 28, pageHeight - 28);

  // ── Top Decorative Line ──
  doc.setDrawColor(124, 58, 237);
  doc.setLineWidth(0.5);
  doc.line(30, 35, pageWidth - 30, 35);
  doc.line(30, 37, pageWidth - 30, 37);

  // ── ClothConnect Title ──
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(124, 58, 237);
  doc.text('CLOTHCONNECT NEPAL', pageWidth / 2, 28, { align: 'center' });

  // ── Certificate of Appreciation ──
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(32);
  doc.setTextColor(30, 27, 75); // Dark purple
  doc.text('Certificate of Appreciation', pageWidth / 2, 60, { align: 'center' });

  // ── Subtitle ──
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.setTextColor(100, 100, 100);
  doc.text('This certificate is proudly presented to', pageWidth / 2, 75, { align: 'center' });

  // ── Donor Name ──
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(36);
  doc.setTextColor(124, 58, 237);
  doc.text(donorName, pageWidth / 2, 100, { align: 'center' });

  // ── Name underline ──
  const nameWidth = doc.getTextWidth(donorName);
  doc.setDrawColor(124, 58, 237);
  doc.setLineWidth(0.8);
  doc.line(
    pageWidth / 2 - nameWidth / 2,
    103,
    pageWidth / 2 + nameWidth / 2,
    103
  );

  // ── Description ──
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.setTextColor(60, 60, 60);
  doc.text(
    'In recognition of their generous donation to ClothConnect Nepal.',
    pageWidth / 2, 118, { align: 'center' }
  );

  doc.text(
    'Your contribution of',
    pageWidth / 2, 130, { align: 'center' }
  );

  // ── Donation Title ──
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(30, 27, 75);
  doc.text('"' + donationTitle + '"', pageWidth / 2, 142, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.setTextColor(60, 60, 60);
  doc.text(
    'has helped families in need across Nepal.',
    pageWidth / 2, 154, { align: 'center' }
  );

  // ── Bottom Decorative Line ──
  doc.setDrawColor(124, 58, 237);
  doc.setLineWidth(0.5);
  doc.line(30, 165, pageWidth - 30, 165);
  doc.line(30, 167, pageWidth - 30, 167);

  // ── Date and Signature Section ──
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(100, 100, 100);

  // Date on left
  doc.text('Date of Delivery:', 50, 180);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 27, 75);
  doc.text(
    new Date(deliveredDate).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric'
    }),
    50, 188
  );

  // Signature on right
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(124, 58, 237);
  doc.text('ClothConnect Nepal', pageWidth - 50, 183, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text('Authorized Signature', pageWidth - 50, 190, { align: 'center' });

  // ── Heart decoration ──
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(124, 58, 237);
//   doc.text('❤', pageWidth / 2, 183, { align: 'center' });

  // ── Bottom text ──
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(10);
  doc.setTextColor(150, 150, 150);
  doc.text(
    'Connecting Hearts Through Clothes | clothconnect.com.np',
    pageWidth / 2, 195, { align: 'center' }
  );

  // Save the PDF
  doc.save('ClothConnect_Donation_Certificate_' + donorName.replace(/ /g, '_') + '.pdf');
};

// ─────────────────────────────────────────────
// Generate Volunteer Certificate
// Called when volunteer completes a task
// ─────────────────────────────────────────────
export const generateVolunteerCertificate = (volunteerName, taskTitle, taskType, completedDate, ngoName) => {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // ── Background ──
  doc.setFillColor(240, 249, 255); // Light blue background
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // ── Outer Border ──
  doc.setDrawColor(37, 99, 235); // Blue
  doc.setLineWidth(3);
  doc.rect(10, 10, pageWidth - 20, pageHeight - 20);

  // ── Inner Border ──
  doc.setDrawColor(147, 197, 253); // Light blue
  doc.setLineWidth(1);
  doc.rect(14, 14, pageWidth - 28, pageHeight - 28);

  // ── Top Decorative Lines ──
  doc.setDrawColor(37, 99, 235);
  doc.setLineWidth(0.5);
  doc.line(30, 35, pageWidth - 30, 35);
  doc.line(30, 37, pageWidth - 30, 37);

  // ── ClothConnect Title ──
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(37, 99, 235);
  doc.text('CLOTHCONNECT NEPAL', pageWidth / 2, 28, { align: 'center' });

  // ── Certificate of Volunteering ──
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(32);
  doc.setTextColor(30, 27, 75);
  doc.text('Certificate of Volunteering', pageWidth / 2, 60, { align: 'center' });

  // ── Subtitle ──
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.setTextColor(100, 100, 100);
  doc.text('This certificate is proudly presented to', pageWidth / 2, 75, { align: 'center' });

  // ── Volunteer Name ──
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(36);
  doc.setTextColor(37, 99, 235);
  doc.text(volunteerName, pageWidth / 2, 100, { align: 'center' });

  // ── Name underline ──
  const nameWidth = doc.getTextWidth(volunteerName);
  doc.setDrawColor(37, 99, 235);
  doc.setLineWidth(0.8);
  doc.line(
    pageWidth / 2 - nameWidth / 2,
    103,
    pageWidth / 2 + nameWidth / 2,
    103
  );

  // ── Description ──
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.setTextColor(60, 60, 60);
  doc.text(
    'In recognition of their valuable contribution as a volunteer.',
    pageWidth / 2, 118, { align: 'center' }
  );

  doc.text('Successfully completed the task:', pageWidth / 2, 130, { align: 'center' });

  // ── Task Title ──
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(30, 27, 75);
  doc.text('"' + taskTitle + '"', pageWidth / 2, 142, { align: 'center' });

  // ── Task Type ──
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(60, 60, 60);
  doc.text(
    'Task Type: ' + taskType + '  |  Organization: ' + ngoName,
    pageWidth / 2, 153, { align: 'center' }
  );

  // ── Bottom Decorative Lines ──
  doc.setDrawColor(37, 99, 235);
  doc.setLineWidth(0.5);
  doc.line(30, 163, pageWidth - 30, 163);
  doc.line(30, 165, pageWidth - 30, 165);

  // ── Date and Signature ──
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(100, 100, 100);

  // Date on left
  doc.text('Date of Completion:', 50, 178);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 27, 75);
  doc.text(
    new Date(completedDate).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric'
    }),
    50, 186
  );

  // Star decoration center
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(37, 99, 235);
//   doc.text('★', pageWidth / 2, 181, { align: 'center' });

  // Signature on right
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(37, 99, 235);
  doc.text('ClothConnect Nepal', pageWidth - 50, 178, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text('Authorized Signature', pageWidth - 50, 186, { align: 'center' });

  // ── Bottom text ──
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(10);
  doc.setTextColor(150, 150, 150);
  doc.text(
    'Connecting Hearts Through Clothes | clothconnect.com.np',
    pageWidth / 2, 195, { align: 'center' }
  );

  // Save the PDF
  doc.save('ClothConnect_Volunteer_Certificate_' + volunteerName.replace(/ /g, '_') + '.pdf');
};