'use client';

import { useAnalytics } from '@/features/analytics/useAnalytics';
import { PageLoader } from '@/components/shared/LoadingSpinner';
import { motion } from 'framer-motion';
import { BarChart2, CheckSquare, Target, FolderOpen, TrendingUp } from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  RadialBarChart, RadialBar, Legend, PieChart, Pie, Cell
} from 'recharts';

const COLORS = ['#4F46E5', '#06B6D4', '#22C55E', '#F59E0B', '#EF4444'];

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07 } }),
};

export default function AnalyticsPage() {
  const { data, isLoading } = useAnalytics();

  if (isLoading) return <PageLoader />;
  if (!data) return null;

  const statCards = [
    { label: 'Total Tasks', value: data.totalTasks, icon: CheckSquare, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
    { label: 'Completed', value: data.completedTasks, icon: CheckSquare, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'Completion Rate', value: `${data.completionRate}%`, icon: TrendingUp, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
    { label: 'Goal Progress', value: `${data.goalProgress}%`, icon: Target, color: 'text-amber-400', bg: 'bg-amber-500/10' },
  ];

  const progressData = [
    { name: 'Goals', value: data.goalProgress, fill: '#4F46E5' },
    { name: 'Projects', value: data.projectProgress, fill: '#06B6D4' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-slate-400 text-sm mt-0.5">Your productivity at a glance</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <motion.div key={card.label} custom={i} variants={cardVariants} initial="hidden" animate="visible">
            <div className="glass rounded-2xl p-5">
              <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center mb-3`}>
                <card.icon className={`w-5 h-5 ${card.color}`} />
              </div>
              <p className="text-2xl font-bold text-white">{card.value}</p>
              <p className="text-sm text-slate-400 mt-0.5">{card.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Completed Tasks */}
        <motion.div custom={4} variants={cardVariants} initial="hidden" animate="visible">
          <div className="glass rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white mb-6">Weekly Completed Tasks</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data.weeklyData} barSize={24}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="week" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.75rem', color: '#E2E8F0' }} />
                <Bar dataKey="completed" fill="#4F46E5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Goal & Project Progress */}
        <motion.div custom={5} variants={cardVariants} initial="hidden" animate="visible">
          <div className="glass rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white mb-6">Goal & Project Progress</h2>
            <ResponsiveContainer width="100%" height={200}>
              <RadialBarChart cx="50%" cy="50%" innerRadius={40} outerRadius={90} data={progressData}>
                <RadialBar dataKey="value" cornerRadius={6} />
                <Legend iconSize={10} wrapperStyle={{ color: '#94A3B8', fontSize: 12 }} />
                <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.75rem', color: '#E2E8F0' }} formatter={(v) => [`${v}%`]} />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Habit Consistency */}
      {data.habitConsistency.length > 0 && (
        <motion.div custom={6} variants={cardVariants} initial="hidden" animate="visible">
          <div className="glass rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white mb-6">Habit Consistency (Last 7 Days)</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.habitConsistency} layout="vertical" barSize={18}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} width={120} />
                <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.75rem', color: '#E2E8F0' }} formatter={(v) => [`${v}%`]} />
                <Bar dataKey="rate" radius={[0, 6, 6, 0]}>
                  {data.habitConsistency.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}
    </div>
  );
}
