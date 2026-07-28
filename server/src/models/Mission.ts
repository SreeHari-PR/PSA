import mongoose, { Document, Schema } from 'mongoose';

export interface IMission extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  vision: string;
  why: string;
  targetYear: number;
  status: 'active' | 'completed' | 'archived';
}

const MissionSchema = new Schema<IMission>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    vision: { type: String, default: '' },
    why: { type: String, default: '' },
    targetYear: { type: Number, required: true },
    status: { type: String, enum: ['active', 'completed', 'archived'], default: 'active' },
  },
  { timestamps: true }
);

export default mongoose.model<IMission>('Mission', MissionSchema);
