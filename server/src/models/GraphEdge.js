import mongoose from 'mongoose';

const graphEdgeSchema = new mongoose.Schema(
  {
    edgeId: { type: String, required: true, unique: true, trim: true },
    from: { type: String, required: true, trim: true },
    to: { type: String, required: true, trim: true },
    distanceMeters: { type: Number, required: true, min: 0.1 },
    bidirectional: { type: Boolean, default: true },
    isAccessible: { type: Boolean, default: true },
    surfaceType: { type: String, default: 'paved', trim: true }
  },
  { timestamps: true }
);

graphEdgeSchema.index({ from: 1, to: 1 });

export const GraphEdge = mongoose.model('GraphEdge', graphEdgeSchema);
