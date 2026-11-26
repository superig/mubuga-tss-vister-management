import mongoose from 'mongoose';

export const IDENTIFICATION_TYPES = ['NATIONAL_ID', 'PASSPORT', 'DRIVER_LICENSE', 'EMPLOYEE_BADGE', 'OTHER'];

const visitorSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: [true, 'Full name is required'], trim: true, maxlength: 120 },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      maxlength: 20,
      match: [/^\+?[0-9\s()-]{7,20}$/, 'Enter a valid phone number'],
    },
    email: {
      type: String,
      default: '',
      lowercase: true,
      trim: true,
      validate: {
        validator: (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
        message: 'Enter a valid email address',
      },
    },
    organization: { type: String, default: '', trim: true, maxlength: 160 },
    identificationType: { type: String, enum: [...IDENTIFICATION_TYPES, null], default: null },
    identificationReference: { type: String, default: '', trim: true, maxlength: 60, select: false },
    photo: { type: String, default: '' },
    photoConsent: { type: Boolean, default: false },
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

visitorSchema.index({ fullName: 1 });
visitorSchema.index({ phone: 1 });
visitorSchema.index({ organization: 1 });
visitorSchema.index({ createdAt: -1 });

export default mongoose.model('Visitor', visitorSchema);
