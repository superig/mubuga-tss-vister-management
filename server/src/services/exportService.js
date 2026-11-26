import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';
import fs from 'node:fs';
import path from 'node:path';
import { env } from '../config/env.js';
import { isEmbeddableImageFile } from '../utils/imageValidation.js';

const NAVY = '#0F2557';
const GOLD = '#B08944';
const INK = '#1F2937';
const MUTED = '#64748B';
const LINE = '#E2E8F0';
const PAGE_W = 841.89;
const PAGE_H = 595.28;
const MARGIN = 36;
const CONTENT_W = PAGE_W - MARGIN * 2;

const dateTimeFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: env.timezone,
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});
const timeFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: env.timezone,
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

const REPORT_TITLES = {
  daily: 'Daily visitor report',
  weekly: 'Weekly visitor report',
  monthly: 'Monthly visitor report',
};

const STATUS_LABEL = { INSIDE: 'Inside', CHECKED_OUT: 'Checked out', CANCELLED: 'Cancelled' };
const STATUS_COLOR = { INSIDE: '#047857', CHECKED_OUT: '#475569', CANCELLED: '#B91C1C' };

const COLUMNS = [
  { key: 'ref', label: 'VISIT REF', x: 36, w: 104 },
  { key: 'visitor', label: 'VISITOR', x: 140, w: 110 },
  { key: 'host', label: 'HOST', x: 250, w: 100 },
  { key: 'dept', label: 'DEPARTMENT', x: 350, w: 90 },
  { key: 'purpose', label: 'PURPOSE', x: 440, w: 118 },
  { key: 'in', label: 'CHECK-IN', x: 558, w: 66 },
  { key: 'out', label: 'CHECK-OUT', x: 624, w: 66 },
  { key: 'duration', label: 'DUR.', x: 690, w: 42 },
  { key: 'status', label: 'STATUS', x: 732, w: 72 },
];

function fmtDateTime(value) {
  return value ? dateTimeFmt.format(new Date(value)) : '—';
}

function fmtTime(value) {
  return value ? timeFmt.format(new Date(value)) : '—';
}

export function streamReportPdf(report, res, filenameBase) {
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filenameBase}.pdf"`);

  const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 0, bufferPages: true });
  doc.pipe(res);

  drawHeader(doc, report);
  drawSummary(doc, report, 104);

  let y = 174;
  drawTableHeader(doc, y);
  y += 22;

  if (report.visits.length === 0) {
    doc.fillColor(MUTED).font('Helvetica-Oblique').fontSize(10).text('No visits were recorded for this period.', MARGIN, y + 10);
    y += 40;
  }

  report.visits.forEach((visit, index) => {
    if (y + 20 > PAGE_H - 48) {
      doc.addPage();
      drawCompactHeader(doc, report);
      drawTableHeader(doc, 84);
      y = 106;
    }
    drawVisitRow(doc, visit, y, index);
    y += 20;
  });

  if (report.topStaff.length > 0) {
    y += 26;
    if (y + 40 + report.topStaff.length * 18 > PAGE_H - 48) {
      doc.addPage();
      drawCompactHeader(doc, report);
      y = 92;
    }
    doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(11).text('MOST VISITED STAFF', MARGIN, y);
    y += 18;
    drawTopStaffHeader(doc, y);
    y += 18;
    report.topStaff.forEach((staff, index) => {
      if (y + 18 > PAGE_H - 48) {
        doc.addPage();
        drawCompactHeader(doc, report);
        y = 92;
        drawTopStaffHeader(doc, y);
        y += 18;
      }
      if (index % 2 === 0) doc.rect(MARGIN, y - 3, CONTENT_W, 17).fill('#F8FAFC');
      doc.fillColor(INK).font('Helvetica').fontSize(8.5);
      doc.text(`${staff.rank}. ${staff.fullName}`, MARGIN + 8, y, { width: 260, lineBreak: false, ellipsis: true });
      doc.text(staff.department, MARGIN + 280, y, { width: 300, lineBreak: false, ellipsis: true });
      doc.fillColor(NAVY).font('Helvetica-Bold').text(String(staff.visits), 700, y, { width: 60, align: 'right' });
      y += 17;
    });
  }

  const pages = doc.bufferedPageRange();
  for (let i = 0; i < pages.count; i += 1) {
    doc.switchToPage(pages.start + i);
    drawFooter(doc, report, i + 1, pages.count);
  }

  doc.end();
}

function resolveLogoPath(report) {
  const url = report.school?.logoUrl;
  if (!url || !url.startsWith('/uploads/')) return null;
  const root = path.resolve(env.uploadDir);
  const file = path.resolve(root, url.slice('/uploads/'.length));
  if (file !== root && !file.startsWith(root + path.sep)) return null;
  return isEmbeddableImageFile(file) ? file : null;
}

function drawHeader(doc, report) {
  doc.rect(0, 0, PAGE_W, 88).fill(NAVY);
  doc.rect(0, 88, PAGE_W, 3).fill(GOLD);

  const logo = resolveLogoPath(report);
  const textX = logo ? MARGIN + 38 : MARGIN;
  if (logo) {
    doc.image(logo, MARGIN, 26, { fit: [28, 28] });
  }

  doc.fillColor('#C6A15B').font('Helvetica-Bold').fontSize(8.5).text(
    `${String(report.school.shortName || report.school.schoolName || 'MUBUGA TSS').toUpperCase()}  ·  VISITOR MANAGEMENT SYSTEM`,
    textX,
    20,
    { characterSpacing: 1.1 }
  );
  doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(19).text(report.school.schoolName, textX, 34, { width: 420 });
  doc.fillColor('#C7D2E9').font('Helvetica').fontSize(8.5).text(
    [report.school.motto, report.school.address].filter(Boolean).join('  ·  '),
    textX,
    62,
    { width: 440, lineBreak: false, ellipsis: true }
  );

  doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(14).text(REPORT_TITLES[report.period.range] || 'Visitor report', 480, 22, {
    width: PAGE_W - 480 - MARGIN,
    align: 'right',
  });
  doc.fillColor('#C7D2E9').font('Helvetica').fontSize(8.5).text(`Reporting period: ${report.period.label}`, 480, 44, {
    width: PAGE_W - 480 - MARGIN,
    align: 'right',
  });
  doc.text(`Generated: ${fmtDateTime(new Date())}`, 480, 57, { width: PAGE_W - 480 - MARGIN, align: 'right' });
}

function drawCompactHeader(doc, report) {
  doc.rect(0, 0, PAGE_W, 60).fill(NAVY);
  doc.rect(0, 60, PAGE_W, 2).fill(GOLD);
  const logo = resolveLogoPath(report);
  const textX = logo ? MARGIN + 26 : MARGIN;
  if (logo) {
    doc.image(logo, MARGIN, 16, { fit: [20, 20] });
  }
  doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(12).text(report.school.schoolName, textX, 18);
  doc.fillColor('#C7D2E9').font('Helvetica').fontSize(8.5).text(
    `${REPORT_TITLES[report.period.range]}  ·  ${report.period.label}`,
    MARGIN,
    38
  );
  doc.fillColor('#C7D2E9').font('Helvetica').fontSize(8.5).text('Continued', 600, 38, {
    width: PAGE_W - 600 - MARGIN,
    align: 'right',
  });
}

function drawSummary(doc, report, top) {
  const items = [
    ['Total visits', report.stats.totalVisits],
    ['Unique visitors', report.stats.uniqueVisitors],
    ['Completed', report.stats.completedCount],
    ['Avg duration', report.stats.avgDuration ? `${report.stats.avgDuration} min` : '—'],
    ['Inside now', report.stats.insideNow],
  ];
  const gap = 10;
  const width = (CONTENT_W - gap * (items.length - 1)) / items.length;

  items.forEach(([label, value], index) => {
    const x = MARGIN + index * (width + gap);
    doc.roundedRect(x, top, width, 48, 6).fillAndStroke('#F4F6FB', '#E2E8F3');
    doc.fillColor(MUTED).font('Helvetica').fontSize(7.2).text(label.toUpperCase(), x + 10, top + 9, {
      characterSpacing: 0.5,
      width: width - 20,
      lineBreak: false,
    });
    doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(15).text(String(value), x + 10, top + 22, { width: width - 20, lineBreak: false });
  });
}

function drawTableHeader(doc, y) {
  doc.rect(MARGIN, y, CONTENT_W, 20).fill('#EEF2FA');
  doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(7).text('', MARGIN, y);
  COLUMNS.forEach((col) => {
    doc.fillColor(MUTED).font('Helvetica-Bold').fontSize(6.8).text(col.label, col.x + 4, y + 7, {
      width: col.w - 8,
      characterSpacing: 0.4,
      lineBreak: false,
    });
  });
}

function drawVisitRow(doc, visit, y, index) {
  const visitor = visit.visitorId || {};
  const staff = visit.staffId || {};
  const values = {
    ref: visit.visitReference,
    visitor: visitor.fullName || '—',
    host: staff.fullName || '—',
    dept: visit.department?.name || '—',
    purpose: visit.purpose,
    in: fmtTime(visit.checkInAt),
    out: fmtTime(visit.checkOutAt),
    duration: visit.duration ? `${visit.duration}m` : '—',
    status: STATUS_LABEL[visit.status] || visit.status,
  };

  if (index % 2 === 0) doc.rect(MARGIN, y - 4, CONTENT_W, 20).fill('#F8FAFC');

  COLUMNS.forEach((col) => {
    const color = col.key === 'status' ? STATUS_COLOR[visit.status] || INK : col.key === 'ref' ? NAVY : INK;
    const isBold = col.key === 'status' || col.key === 'ref';
    doc.fillColor(color).font(isBold ? 'Helvetica-Bold' : 'Helvetica').fontSize(7.6).text(String(values[col.key] ?? '—'), col.x + 4, y + 2, {
      width: col.w - 8,
      lineBreak: false,
      ellipsis: true,
      height: 10,
    });
  });

  doc.moveTo(MARGIN, y + 15).lineTo(PAGE_W - MARGIN, y + 15).lineWidth(0.3).strokeColor(LINE).stroke();
}

function drawTopStaffHeader(doc, y) {
  doc.rect(MARGIN, y - 3, CONTENT_W, 18).fill('#EEF2FA');
  doc.fillColor(MUTED).font('Helvetica-Bold').fontSize(7).text('STAFF MEMBER', MARGIN + 8, y + 2, { width: 260 });
  doc.text('DEPARTMENT', MARGIN + 280, y + 2, { width: 300 });
  doc.text('VISITS', 700, y + 2, { width: 60, align: 'right' });
}

function drawFooter(doc, report, page, total) {
  doc.moveTo(MARGIN, PAGE_H - 34).lineTo(PAGE_W - MARGIN, PAGE_H - 34).lineWidth(0.5).strokeColor(LINE).stroke();
  doc.fillColor(MUTED).font('Helvetica').fontSize(7.5).text(
    `${report.school.schoolName} · Visitor Management System · Confidential`,
    MARGIN,
    PAGE_H - 26,
    { width: 500, lineBreak: false }
  );
  doc.text(`Page ${page} of ${total}`, PAGE_W - MARGIN - 120, PAGE_H - 26, { width: 120, align: 'right' });
}

export async function streamReportExcel(report, res, filenameBase) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'MUBUGA TSS Visitor Management System';
  workbook.created = new Date();

  const summary = workbook.addWorksheet('Summary', { views: [{ showGridLines: false }] });
  summary.columns = [{ width: 34 }, { width: 64 }];

  summary.mergeCells('A1:B1');
  summary.getCell('A1').value = `${report.school.schoolName} — Visitor Report`;
  summary.getCell('A1').font = { bold: true, size: 16, color: { argb: 'FF0F2557' } };
  summary.getRow(1).height = 26;

  const meta = [
    ['Report type', REPORT_TITLES[report.period.range] || 'Visitor report'],
    ['Reporting period', report.period.label],
    ['Address', report.school.address || '—'],
    ['Contact', [report.school.phone, report.school.email].filter(Boolean).join(' · ') || '—'],
    ['Generated', fmtDateTime(new Date())],
  ];
  meta.forEach(([label, value], index) => {
    const row = summary.addRow([label, value]);
    row.getCell(1).font = { bold: true, color: { argb: 'FF334155' } };
    row.getCell(2).font = { color: { argb: 'FF334155' } };
    row.height = 18 + (index === 0 ? 6 : 0);
  });

  summary.addRow([]);
  const metricsHeader = summary.addRow(['Metric', 'Value']);
  metricsHeader.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F2557' } };
    cell.alignment = { vertical: 'middle' };
  });

  const metrics = [
    ['Total visits', report.stats.totalVisits],
    ['Unique visitors', report.stats.uniqueVisitors],
    ['Completed visits', report.stats.completedCount],
    ['Cancelled visits', report.stats.cancelledCount],
    ['Average duration (minutes)', report.stats.avgDuration],
    ['Visitors currently inside', report.stats.insideNow],
    ['Pending staff confirmations', report.stats.pendingAcknowledgements],
    ['Busiest day', report.stats.peakDay ? `${report.stats.peakDay.date} (${report.stats.peakDay.visits} visits)` : '—'],
  ];
  metrics.forEach(([label, value]) => {
    const row = summary.addRow([label, value]);
    row.getCell(1).font = { color: { argb: 'FF334155' } };
    row.getCell(2).font = { bold: true, color: { argb: 'FF0F2557' } };
  });

  summary.addRow([]);
  const staffTitle = summary.addRow(['Most visited staff', '']);
  staffTitle.getCell(1).font = { bold: true, size: 12, color: { argb: 'FF0F2557' } };
  const staffHeader = summary.addRow(['Staff member', 'Visits']);
  staffHeader.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1C3570' } };
  });
  if (report.topStaff.length === 0) {
    summary.addRow(['No visits in this period', '—']);
  }
  report.topStaff.forEach((staff) => {
    const row = summary.addRow([`${staff.fullName} (${staff.department})`, staff.visits]);
    row.getCell(2).alignment = { horizontal: 'left' };
  });

  const visitsSheet = workbook.addWorksheet('Visits');
  visitsSheet.columns = [
    { header: 'Visit reference', key: 'ref', width: 24 },
    { header: 'Visitor', key: 'visitor', width: 26 },
    { header: 'Organization', key: 'organization', width: 28 },
    { header: 'Host', key: 'host', width: 26 },
    { header: 'Department', key: 'department', width: 26 },
    { header: 'Purpose', key: 'purpose', width: 38 },
    { header: 'Badge number', key: 'badge', width: 18 },
    { header: 'Check-in', key: 'checkIn', width: 22 },
    { header: 'Check-out', key: 'checkOut', width: 22 },
    { header: 'Duration (min)', key: 'duration', width: 15 },
    { header: 'Status', key: 'status', width: 14 },
    { header: 'Registered by', key: 'registeredBy', width: 22 },
  ];
  styleHeader(visitsSheet.getRow(1));
  visitsSheet.views = [{ state: 'frozen', ySplit: 1 }];
  visitsSheet.autoFilter = { from: 'A1', to: 'L1' };
  report.visits.forEach((visit) => {
    visitsSheet.addRow({
      ref: visit.visitReference,
      visitor: visit.visitorId?.fullName || '—',
      organization: visit.visitorId?.organization || '—',
      host: visit.staffId?.fullName || '—',
      department: visit.department?.name || '—',
      purpose: visit.purpose,
      badge: visit.badgeNumber || '—',
      checkIn: fmtDateTime(visit.checkInAt),
      checkOut: visit.checkOutAt ? fmtDateTime(visit.checkOutAt) : '—',
      duration: visit.duration ?? '—',
      status: STATUS_LABEL[visit.status] || visit.status,
      registeredBy: visit.registeredBy?.fullName || '—',
    });
  });

  const deptSheet = workbook.addWorksheet('Departments');
  deptSheet.columns = [
    { header: 'Department', key: 'name', width: 34 },
    { header: 'Visits', key: 'count', width: 12 },
  ];
  styleHeader(deptSheet.getRow(1));
  report.departments.forEach((dept) => deptSheet.addRow(dept));

  const staffSheet = workbook.addWorksheet('Staff breakdown');
  staffSheet.columns = [
    { header: 'Rank', key: 'rank', width: 8 },
    { header: 'Staff member', key: 'fullName', width: 30 },
    { header: 'Job title', key: 'jobTitle', width: 28 },
    { header: 'Department', key: 'department', width: 30 },
    { header: 'Visits', key: 'visits', width: 10 },
  ];
  styleHeader(staffSheet.getRow(1));
  report.topStaff.forEach((staff) => staffSheet.addRow(staff));

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="${filenameBase}.xlsx"`);
  await workbook.xlsx.write(res);
  res.end();
}

function styleHeader(row) {
  row.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F2557' } };
    cell.alignment = { vertical: 'middle' };
    cell.border = { bottom: { style: 'thin', color: { argb: 'FFB08944' } } };
  });
  row.height = 22;
}
