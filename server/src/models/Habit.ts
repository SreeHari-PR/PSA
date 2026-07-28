import mongoose, { Document, Schema } from 'mongoose';

export interface IHabit extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  frequency: 'daily' | 'weekly';
  streak: number;
  longestStreak: number;
  completions: Date[];
}

const HabitSchema = new Schema<IHabit>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    frequency: { type: String, enum: ['daily', 'weekly'], default: 'daily' },
    streak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    completions: [{ type: Date }],
  },
  { timestamps: true }
);

export default mongoose.model<IHabit>('Habit', HabitSchema);
