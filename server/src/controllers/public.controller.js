import Visit from '../models/Visit.js';
import Setting from '../models/Setting.js';
import ApiError from '../utils/ApiError.js';
import { maskPersonName } from '../utils/text.js';

export async function verifyVisit(req, res) {
  const reference = String(req.params.reference || '').toUpperCase().trim();
  const visit = await Visit.findOne({ visitReference: reference })
    .populate('visitorId', 'fullName organization')
    .populate('staffId', 'fullName jobTitle')
    .populate('department', 'name')
    .lean();

  if (!visit) throw ApiError.notFound('No visit matches that reference. Please contact reception.');

  const settings = await Setting.getSettings();

  res.json({
    data: {
      reference: visit.visitReference,
      status: visit.status,
      badgeNumber: visit.badgeNumber,
      visitorName: maskPersonName(visit.visitorId?.fullName),
      organization: visit.visitorId?.organization || '',
      host: visit.staffId?.fullName || '',
      hostTitle: visit.staffId?.jobTitle || '',
      department: visit.department?.name || '',
      purpose: visit.purpose,
      checkInAt: visit.checkInAt,
      checkOutAt: visit.checkOutAt,
      school: settings.schoolName,
      verifiedAt: new Date(),
    },
  });
}
