import mongoose, { Document, Schema } from 'mongoose';

export interface IWeeklyReview extends Document {
  userId: mongoose.Types.ObjectId;
  weekStart: Date;
  wentWell: string;
  didntGoWell: string;
  biggestAchievement: string;
  biggestDistraction: string;
  nextWeekPriorities: string;
}

const WeeklyReviewSchema = new Schema<IWeeklyReview>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    weekStart: { type: Date, required: true },
    wentWell: { type: String, default: '' },
    didntGoWell: { type: String, default: '' },
    biggestAchievement: { type: String, default: '' },
    biggestDistraction: { type: String, default: '' },
    nextWeekPriorities: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model<IWeeklyReview>('WeeklyReview', WeeklyReviewSchema);
