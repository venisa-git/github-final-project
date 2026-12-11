import mongoose from 'mongoose';

const graphNodeSchema = new mongoose.Schema(
  {
    nodeId: { type: String, required: true, unique: true, trim: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    label: { type: String, default: '', trim: true },
    isIndoor: { type: Boolean, default: false },
    floor: { type: String, default: '', trim: true }
  },
  { timestamps: true }
);

export const GraphNode = mongoose.model('GraphNode', graphNodeSchema);
