import { buildReport } from '../services/reportService.js';
import { streamReportExcel, streamReportPdf } from '../services/exportService.js';
import { recordAudit } from '../services/auditService.js';

export async function getReportOverview(req, res) {
  const report = await buildReport({ range: req.query.range, date: req.query.date });
  res.json({
    data: {
      ...report,
      visits: report.visits.slice(0, 100),
      visitsTotal: report.visits.length,
      currentlyInside: report.currentlyInside.slice(0, 50),
    },
  });
}

export async function exportReport(req, res) {
  const format = req.query.format === 'xlsx' || req.query.format === 'excel' ? 'xlsx' : 'pdf';
  const report = await buildReport({ range: req.query.range, date: req.query.date });
  const filenameBase = `mubuga-tss-${report.period.range}-report-${report.period.dateKey}`;

  await recordAudit({
    req,
    action: 'REPORT_EXPORT',
    description: `Exported ${report.period.range} visitor report (${report.period.label}) as ${format.toUpperCase()}`,
    meta: { format, range: report.period.range },
  });

  if (format === 'xlsx') {
    await streamReportExcel(report, res, filenameBase);
    return;
  }
  streamReportPdf(report, res, filenameBase);
}
