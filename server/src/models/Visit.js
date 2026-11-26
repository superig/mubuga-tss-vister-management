import mongoose from 'mongoose';

const visitSchema = new mongoose.Schema(
  {
    visitReference: { type: String, required: true, unique: true, uppercase: true, trim: true },
    visitorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Visitor', required: true },
    staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'Staff', required: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    purpose: { type: String, required: [true, 'Purpose of visit is required'], trim: true, maxlength: 300 },
    badgeNumber: { type: String, default: '', trim: true, uppercase: true, maxlength: 30 },
    checkInAt: { type: Date, default: Date.now },
    checkOutAt: { type: Date, default: null },
    duration: { type: Number, default: null, min: 0 },
    status: { type: String, enum: ['INSIDE', 'CHECKED_OUT', 'CANCELLED'], default: 'INSIDE', index: true },
    staffResponse: { type: String, enum: ['PENDING', 'ACKNOWLEDGED'], default: 'PENDING' },
    staffRespondedAt: { type: Date, default: null },
    registeredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    cancelReason: { type: String, default: '', maxlength: 200 },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

visitSchema.index({ status: 1, checkInAt: -1 });
visitSchema.index({ staffId: 1, checkInAt: -1 });
visitSchema.index({ visitorId: 1, checkInAt: -1 });
visitSchema.index({ department: 1, checkInAt: -1 });
visitSchema.index({ checkInAt: -1 });
// Ensures a visitor cannot have two concurrent active visits, even under race conditions.
visitSchema.index(
  { visitorId: 1 },
  { unique: true, partialFilterExpression: { status: 'INSIDE' }, name: 'uniq_active_visit_per_visitor' }
);

export default mongoose.model('Visit', visitSchema);
