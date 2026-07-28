'use client';

import { useState, useEffect } from 'react';
import { useReviews, useCreateReview, useUpdateReview } from '@/features/reviews/useReviews';
import { WeeklyReview } from '@/types';
import { PageLoader } from '@/components/shared/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { BookOpen, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { format, startOfWeek, addWeeks, subWeeks } from 'date-fns';
import { startOfCurrentWeek } from '@/utils/dateHelpers';
import toast from 'react-hot-toast';

const reviewSchema = z.object({
  wentWell: z.string().optional(),
  didntGoWell: z.string().optional(),
  biggestAchievement: z.string().optional(),
  biggestDistraction: z.string().optional(),
  nextWeekPriorities: z.string().optional(),
});
type ReviewForm = z.infer<typeof reviewSchema>;

const questions = [
  { field: 'wentWell' as const, label: '✅ What went well this week?', placeholder: 'Reflect on your wins...' },
  { field: 'didntGoWell' as const, label: "❌ What didn't go well?", placeholder: 'Honest reflection helps growth...' },
  { field: 'biggestAchievement' as const, label: '🏆 Biggest achievement?', placeholder: 'What are you most proud of?' },
  { field: 'biggestDistraction' as const, label: '🚫 Biggest distraction?', placeholder: 'What took you off track?' },
  { field: 'nextWeekPriorities' as const, label: '🎯 Next week priorities?', placeholder: 'What will you focus on?' },
];

export default function ReviewsPage() {
  const { data: reviews = [], isLoading } = useReviews();
  const createReview = useCreateReview();
  const updateReview = useUpdateReview();
  const [currentWeek, setCurrentWeek] = useState(startOfCurrentWeek());
  const [viewingPast, setViewingPast] = useState<WeeklyReview | null>(null);

  const weekReview = reviews.find((r) => {
    const rWeek = startOfWeek(new Date(r.weekStart), { weekStartsOn: 1 });
    return rWeek.getTime() === currentWeek.getTime();
  });

  const { register, handleSubmit, reset, formState: { isDirty } } = useForm<ReviewForm>({
    resolver: zodResolver(reviewSchema),
  });

  useEffect(() => {
    if (weekReview) {
      reset({
        wentWell: weekReview.wentWell,
        didntGoWell: weekReview.didntGoWell,
        biggestAchievement: weekReview.biggestAchievement,
        biggestDistraction: weekReview.biggestDistraction,
        nextWeekPriorities: weekReview.nextWeekPriorities,
      });
    } else {
      reset({});
    }
  }, [weekReview, currentWeek, reset]);

  async function onSubmit(values: ReviewForm) {
    if (weekReview) {
      await updateReview.mutateAsync({ id: weekReview._id, ...values });
    } else {
      await createReview.mutateAsync({ weekStart: currentWeek.toISOString(), ...values });
    }
  }

  if (isLoading) return <PageLoader />;

  const isCurrentWeek = currentWeek.getTime() === startOfCurrentWeek().getTime();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Weekly Review</h1>
        <p className="text-slate-400 text-sm mt-0.5">Reflect on your week to improve continuously</p>
      </div>

      {/* Week Navigation */}
      <div className="glass rounded-2xl p-4 flex items-center justify-between">
        <button onClick={() => setCurrentWeek(subWeeks(currentWeek, 1))} className="p-2 rounded-xl hover:bg-white/5 text-slate-400 hover:text-white transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <p className="text-white font-semibold">
            Week of {format(currentWeek, 'MMM d')} – {format(addWeeks(currentWeek, 1), 'MMM d, yyyy')}
          </p>
          {isCurrentWeek && <p className="text-xs text-indigo-400 mt-0.5">Current week</p>}
          {weekReview && <p className="text-xs text-emerald-400 mt-0.5">✓ Review saved</p>}
        </div>
        <button
          onClick={() => setCurrentWeek(addWeeks(currentWeek, 1))}
          disabled={isCurrentWeek}
          className="p-2 rounded-xl hover:bg-white/5 text-slate-400 hover:text-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Review Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {questions.map((q, i) => (
          <motion.div key={q.field} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
            <div className="glass rounded-2xl p-5">
              <Label className="text-slate-200 text-sm font-semibold mb-3 block">{q.label}</Label>
              <Textarea
                {...register(q.field)}
                placeholder={q.placeholder}
                rows={3}
                className="bg-white/5 border-white/10 text-slate-200 placeholder:text-slate-600 resize-none focus:border-indigo-500"
              />
            </div>
          </motion.div>
        ))}

        <Button
          type="submit"
          disabled={createReview.isPending || updateReview.isPending}
          className="w-full gradient-primary hover:opacity-90 text-white font-semibold rounded-xl py-3 shadow-lg shadow-indigo-500/20"
        >
          {createReview.isPending || updateReview.isPending ? 'Saving...' : weekReview ? '💾 Update Review' : '💾 Save Review'}
        </Button>
      </form>

      {/* Past Reviews */}
      {reviews.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-white mb-3">Past Reviews</h2>
          <div className="space-y-2">
            {reviews.slice(0, 10).map((review) => (
              <button
                key={review._id}
                onClick={() => setCurrentWeek(startOfWeek(new Date(review.weekStart), { weekStartsOn: 1 }))}
                className="w-full glass glass-hover rounded-xl p-4 text-left flex items-center gap-3"
              >
                <BookOpen className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                <span className="text-sm text-slate-300">Week of {format(new Date(review.weekStart), 'MMM d, yyyy')}</span>
                <span className="ml-auto text-xs text-emerald-400">✓ Saved</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
