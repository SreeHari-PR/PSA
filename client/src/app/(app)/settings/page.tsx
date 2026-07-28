'use client';

import { useState } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { motion } from 'framer-motion';
import { User, Lock, Zap } from 'lucide-react';
import api from '@/lib/axios';
import toast from 'react-hot-toast';

const profileSchema = z.object({
  name: z.string().min(2, 'At least 2 characters'),
  email: z.string().email('Invalid email'),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(6),
  newPassword: z.string().min(6),
});

type ProfileForm = z.infer<typeof profileSchema>;
type PasswordForm = z.infer<typeof passwordSchema>;

export default function SettingsPage() {
  const { user } = useAuth();
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const { register: regProfile, handleSubmit: handleProfile, formState: { errors: profileErrors } } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? '', email: user?.email ?? '' },
  });

  const { register: regPassword, handleSubmit: handlePassword, reset: resetPassword, formState: { errors: passwordErrors } } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
  });

  async function onProfileSubmit() {
    toast.success('Profile updated (feature requires additional API endpoint)');
  }

  async function onPasswordSubmit() {
    toast.success('Password change requires additional API endpoint');
    resetPassword();
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-slate-400 text-sm mt-0.5">Manage your account preferences</p>
      </div>

      {/* App Info */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="glass rounded-2xl p-6 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <Zap className="w-7 h-7 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">PSA — Personal Success App</h2>
            <p className="text-sm text-slate-400">Your personal productivity and time management hub</p>
            <p className="text-xs text-slate-600 mt-1">Version 1.0.0</p>
          </div>
        </div>
      </motion.div>

      {/* Profile */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <div className="glass rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
            <User className="w-5 h-5 text-indigo-400" /> Profile
          </h2>
          <form onSubmit={handleProfile(onProfileSubmit)} className="space-y-4">
            <div>
              <Label className="text-slate-300 text-sm">Full Name</Label>
              <Input {...regProfile('name')} className="mt-1 bg-white/5 border-white/10 text-white" />
              {profileErrors.name && <p className="text-xs text-red-400 mt-1">{profileErrors.name.message}</p>}
            </div>
            <div>
              <Label className="text-slate-300 text-sm">Email</Label>
              <Input type="email" {...regProfile('email')} className="mt-1 bg-white/5 border-white/10 text-white" />
              {profileErrors.email && <p className="text-xs text-red-400 mt-1">{profileErrors.email.message}</p>}
            </div>
            <Button type="submit" className="gradient-primary hover:opacity-90 text-white rounded-xl">Save Profile</Button>
          </form>
        </div>
      </motion.div>

      {/* Password */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="glass rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
            <Lock className="w-5 h-5 text-indigo-400" /> Change Password
          </h2>
          <form onSubmit={handlePassword(onPasswordSubmit)} className="space-y-4">
            <div>
              <Label className="text-slate-300 text-sm">Current Password</Label>
              <Input type="password" {...regPassword('currentPassword')} placeholder="••••••••" className="mt-1 bg-white/5 border-white/10 text-white placeholder:text-slate-600" />
            </div>
            <div>
              <Label className="text-slate-300 text-sm">New Password</Label>
              <Input type="password" {...regPassword('newPassword')} placeholder="••••••••" className="mt-1 bg-white/5 border-white/10 text-white placeholder:text-slate-600" />
            </div>
            <Button type="submit" variant="outline" className="border-white/10 text-slate-300 hover:bg-white/5 rounded-xl">Update Password</Button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
