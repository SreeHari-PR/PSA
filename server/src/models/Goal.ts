import mongoose, { Document, Schema } from 'mongoose';

export interface IGoal extends Document {
  userId: mongoose.Types.ObjectId;
  missionId: mongoose.Types.ObjectId | null;
  title: string;
  description: string;
  deadline: Date | null;
  progress: number;
  status: 'active' | 'completed' | 'archived';
}

const GoalSchema = new Schema<IGoal>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    missionId: { type: Schema.Types.ObjectId, ref: 'Mission', default: null },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    deadline: { type: Date, default: null },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    status: { type: String, enum: ['active', 'completed', 'archived'], default: 'active' },
  },
  { timestamps: true }
);

export default mongoose.model<IGoal>('Goal', GoalSchema);
