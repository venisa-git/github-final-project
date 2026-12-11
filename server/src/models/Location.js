import mongoose from 'mongoose';

const locationSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    shortName: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: [
        'academic',
        'laboratory',
        'library',
        'office',
        'canteen',
        'hostel',
        'auditorium',
        'gate',
        'sports',
        'medical',
        'other'
      ]
    },
    building: { type: String, default: '', trim: true },
    floor: { type: String, default: '', trim: true },
    timings: { type: String, default: '', trim: true },
    description: { type: String, default: '', trim: true },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    },
    nearestNodeId: { type: String, required: true, trim: true },
    indoorNodeId: { type: String, default: '', trim: true },
    visitCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

locationSchema.index({ name: 'text', shortName: 'text', building: 'text', description: 'text' });
locationSchema.index({ isActive: 1, category: 1 });

export const Location = mongoose.model('Location', locationSchema);
