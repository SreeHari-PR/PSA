import mongoose, { Document, Schema } from 'mongoose';

export interface ITask extends Document {
  userId: mongoose.Types.ObjectId;
  projectId: mongoose.Types.ObjectId | null;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'todo' | 'in_progress' | 'done';
  deadline: Date | null;
  estimatedTime: number | null; // minutes
  actualTime: number | null;   // minutes
  tags: string[];
  notes: string;
  updatedAt: Date | null;
  createdAt: Date | null;
}

const TaskSchema = new Schema<ITask>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', default: null },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
    status: { type: String, enum: ['todo', 'in_progress', 'done'], default: 'todo' },
    deadline: { type: Date, default: null },
    estimatedTime: { type: Number, default: null },
    actualTime: { type: Number, default: null },
    tags: [{ type: String }],
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model<ITask>('Task', TaskSchema);
