'use client';

import { useAuth } from '@/features/auth/AuthProvider';
import { useUIStore } from '@/store/uiStore';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { LogOut, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

interface TopNavProps {
  title: string;
}

export function TopNav({ title }: TopNavProps) {
  const { user, logout } = useAuth();
  const { sidebarCollapsed } = useUIStore();
  const router = useRouter();

  function handleLogout() {
    logout();
    toast.success('Logged out');
    router.push('/login');
  }

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <header
      className="fixed top-0 right-0 h-16 z-30 flex items-center justify-between px-6"
      style={{
        left: sidebarCollapsed ? 72 : 240,
        transition: 'left 0.25s ease-in-out',
        background: 'rgba(15, 23, 42, 0.8)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      <h2 className="text-lg font-semibold text-white">{title}</h2>

      <DropdownMenu>
        <DropdownMenuTrigger>
          <div className="flex items-center gap-3 px-3 py-1.5 rounded-xl hover:bg-white/5 transition-colors">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-slate-200">{user?.name}</p>
              <p className="text-xs text-slate-500">{user?.email}</p>
            </div>
            <Avatar className="w-9 h-9 border border-white/10">
              <AvatarFallback className="bg-indigo-500/20 text-indigo-300 text-sm font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
          </div>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="bg-[#1E293B] border-white/10 text-slate-200">
          <DropdownMenuItem onClick={() => router.push('/settings')} className="hover:bg-white/5 cursor-pointer">
            <User className="w-4 h-4 mr-2" /> Profile & Settings
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleLogout} className="hover:bg-white/5 cursor-pointer text-red-400">
            <LogOut className="w-4 h-4 mr-2" /> Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
