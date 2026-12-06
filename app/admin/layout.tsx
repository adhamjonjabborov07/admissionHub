import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  ShieldCheck,
  GraduationCap,
  Users,
  LayoutDashboard,
  MessageSquare,
  FileText,
  Image as ImageIcon,
  Flag,
} from 'lucide-react';
import { requireAdmin } from '@/lib/auth';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();
  if (!admin) {
    redirect('/auth/login');
  }

  return (
    <div className="container mx-auto max-w-7xl px-4 py-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border bg-card p-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-foreground text-background">
            <ShieldCheck className="h-5 w-5 text-primary" strokeWidth={1.5} />
          </div>
          <div>
            <div className="font-display text-sm font-bold text-foreground">UniPath Admin</div>
            <div className="font-mono text-xs text-muted-foreground">{admin.email}</div>
          </div>
        </div>

        <nav className="flex flex-wrap gap-2">
          <Link
            href="/admin"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border border-border px-3.5 text-xs font-semibold hover:bg-muted"
          >
            <LayoutDashboard className="h-4 w-4 text-primary" strokeWidth={1.5} />
            Overview
          </Link>
          <Link
            href="/admin/universities"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border border-border px-3.5 text-xs font-semibold hover:bg-muted"
          >
            <GraduationCap className="h-4 w-4 text-primary" strokeWidth={1.5} />
            Universities
          </Link>
          <Link
            href="/admin/reviews"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border border-border px-3.5 text-xs font-semibold hover:bg-muted"
          >
            <MessageSquare className="h-4 w-4 text-primary" strokeWidth={1.5} />
            Reviews
          </Link>
          <Link
            href="/admin/essays"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border border-border px-3.5 text-xs font-semibold hover:bg-muted"
          >
            <FileText className="h-4 w-4 text-primary" strokeWidth={1.5} />
            Essays
          </Link>
          <Link
            href="/admin/media"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border border-border px-3.5 text-xs font-semibold hover:bg-muted"
          >
            <ImageIcon className="h-4 w-4 text-primary" strokeWidth={1.5} />
            Media
          </Link>
          <Link
            href="/admin/reports"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border border-border px-3.5 text-xs font-semibold hover:bg-muted"
          >
            <Flag className="h-4 w-4 text-primary" strokeWidth={1.5} />
            Reports
          </Link>
          <Link
            href="/admin/users"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border border-border px-3.5 text-xs font-semibold hover:bg-muted"
          >
            <Users className="h-4 w-4 text-primary" strokeWidth={1.5} />
            Users
          </Link>
        </nav>
      </div>
      {children}
    </div>
  );
}
