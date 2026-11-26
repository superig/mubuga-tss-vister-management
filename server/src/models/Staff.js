import mongoose from 'mongoose';

const staffSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: [true, 'Full name is required'], trim: true, maxlength: 120 },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      match: [/^\+?[0-9\s()-]{7,20}$/, 'Enter a valid phone number'],
    },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true, index: true },
    jobTitle: { type: String, required: [true, 'Job title is required'], trim: true, maxlength: 120 },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    isActive: { type: Boolean, default: true, index: true },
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

staffSchema.index({ fullName: 1 });
staffSchema.index({ isActive: 1, department: 1 });

export default mongoose.model('Staff', staffSchema);
