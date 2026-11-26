import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: 'system' },
    schoolName: { type: String, default: 'MUBUGA TSS', trim: true, maxlength: 160 },
    shortName: { type: String, default: 'MUBUGA TSS', trim: true, maxlength: 40 },
    logoUrl: { type: String, default: '', trim: true, maxlength: 220 },
    motto: { type: String, default: 'Skills for a Prosperous Future', trim: true, maxlength: 160 },
    address: { type: String, default: '', trim: true, maxlength: 200 },
    phone: { type: String, default: '', trim: true, maxlength: 40 },
    email: { type: String, default: '', trim: true, maxlength: 120 },
    website: { type: String, default: '', trim: true, maxlength: 120 },
    badgeNote: {
      type: String,
      default: 'Please wear this badge visibly and return it at the reception desk when leaving.',
      trim: true,
      maxlength: 300,
    },
    allowVisitorPhotos: { type: Boolean, default: true },
    visitRetentionDays: { type: Number, default: 365, min: 30, max: 3650 },
    defaultLanguage: { type: String, enum: ['en', 'rw', 'sw', 'fr'], default: 'en' },
    defaultTheme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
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

settingSchema.statics.getSettings = async function getSettings() {
  const existing = await this.findOne({ key: 'system' });
  if (existing) return existing;
  try {
    return await this.create({ key: 'system' });
  } catch {
    // Another request created it first.
    return this.findOne({ key: 'system' });
  }
};

export default mongoose.model('Setting', settingSchema);
