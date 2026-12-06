'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { CheckCircle2, EyeOff, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useToast } from '@/components/ui/toast';

interface AdminMediaItem {
  id: string;
  kind: string;
  storagePath: string;
  thumbPath: string | null;
  altTextUz: string;
  caption: string | null;
  sourceUrl: string;
  licenseName: string;
  licenseUrl: string;
  authorCredit: string;
  approved: boolean;
  status: string;
  university: { id: string; slug: string; nameEn: string; nameUz: string };
}

interface UniOption {
  id: string;
  slug: string;
  nameEn: string;
}

export default function AdminMediaPage() {
  const { toast } = useToast();
  const [items, setItems] = React.useState<AdminMediaItem[]>([]);
  const [unis, setUnis] = React.useState<UniOption[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [uploading, setUploading] = React.useState(false);

  const [universityId, setUniversityId] = React.useState('');
  const [file, setFile] = React.useState<File | null>(null);
  const [altTextUz, setAltTextUz] = React.useState('');
  const [sourceUrl, setSourceUrl] = React.useState('');
  const [licenseName, setLicenseName] = React.useState('CC BY-SA 4.0');
  const [licenseUrl, setLicenseUrl] = React.useState('https://creativecommons.org/licenses/by-sa/4.0/');
  const [authorCredit, setAuthorCredit] = React.useState('');

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const [mRes, uRes] = await Promise.all([
        fetch('/api/admin/media').then((r) => r.json()),
        fetch('/api/admin/universities').then((r) => r.json()),
      ]);
      if (Array.isArray(mRes.items)) setItems(mRes.items);
      if (Array.isArray(uRes.items)) {
        setUnis(uRes.items);
        if (!universityId && uRes.items[0]) setUniversityId(uRes.items[0].id);
      }
    } finally {
      setLoading(false);
    }
  }, [universityId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !universityId) {
      toast('Select an image file and university', 'error');
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.set('universityId', universityId);
      fd.set('file', file);
      fd.set('altTextUz', altTextUz || 'Universitet kampusi surati');
      fd.set('altTextEn', altTextUz || 'University campus photo');
      fd.set('sourceUrl', sourceUrl);
      fd.set('licenseName', licenseName);
      fd.set('licenseUrl', licenseUrl);
      fd.set('authorCredit', authorCredit);

      const res = await fetch('/api/admin/media', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Upload failed', 'error');
        return;
      }
      toast('Photo converted to WebP variants and approved', 'success');
      setFile(null);
      setAltTextUz('');
      setAuthorCredit('');
      await load();
    } finally {
      setUploading(false);
    }
  };

  const toggleStatus = async (id: string, action: 'APPROVE' | 'HIDE') => {
    const res = await fetch('/api/admin/media', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action }),
    });
    if (!res.ok) {
      toast('Failed to update media', 'error');
      return;
    }
    toast(`Media ${action === 'APPROVE' ? 'approved' : 'hidden'}`, 'success');
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="bento-label">Rights-Safe Media</p>
        <h1 className="font-display text-2xl font-bold">Campus Photos &amp; Licenses ({items.length})</h1>
      </div>

      <form onSubmit={handleUpload} className="bento-tile space-y-4">
        <h2 className="font-display text-lg font-bold">Upload New Licensed Photo (WebP conversion)</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="bento-label mb-1 block">University</label>
            <Select value={universityId} onChange={(e) => setUniversityId(e.target.value)} required>
              {unis.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nameEn}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="bento-label mb-1 block">Image File</label>
            <Input
              type="file"
              accept="image/*"
              required
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </div>
          <div>
            <label className="bento-label mb-1 block">Alt Text (UZ)</label>
            <Input
              required
              value={altTextUz}
              onChange={(e) => setAltTextUz(e.target.value)}
              placeholder="MIT asosiy kampus binosi"
            />
          </div>
          <div>
            <label className="bento-label mb-1 block">Source URL (Wikimedia / Press kit)</label>
            <Input
              type="url"
              required
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://commons.wikimedia.org/wiki/File:..."
            />
          </div>
          <div>
            <label className="bento-label mb-1 block">License Name</label>
            <Input
              required
              value={licenseName}
              onChange={(e) => setLicenseName(e.target.value)}
              placeholder="CC0 / CC BY 4.0 / CC BY-SA 4.0 / Official press kit"
            />
          </div>
          <div>
            <label className="bento-label mb-1 block">License URL</label>
            <Input
              type="url"
              required
              value={licenseUrl}
              onChange={(e) => setLicenseUrl(e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="bento-label mb-1 block">Author / Credit</label>
            <Input
              required
              value={authorCredit}
              onChange={(e) => setAuthorCredit(e.target.value)}
              placeholder="Wikimedia Commons contributor / University Press Office"
            />
          </div>
          <div className="flex items-end">
            <Button type="submit" disabled={uploading} className="w-full">
              <Upload className="h-4 w-4" strokeWidth={1.5} />
              {uploading ? 'Processing...' : 'Upload WebP'}
            </Button>
          </div>
        </div>
      </form>

      {loading ? (
        <div className="bento-tile py-10 text-center text-sm text-muted-foreground">Loading media...</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((m) => (
            <div key={m.id} className="bento-tile flex flex-col justify-between space-y-3">
              <div className="space-y-2">
                {m.thumbPath && (
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border bg-muted">
                    <Image
                      src={m.thumbPath}
                      alt={m.altTextUz}
                      fill
                      sizes="360px"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="flex items-center justify-between gap-2 text-xs">
                  <Link
                    href={`/universities/${m.university.slug}?tab=gallery`}
                    className="truncate font-semibold hover:text-primary"
                  >
                    {m.university.nameEn}
                  </Link>
                  <span className="rounded-full border border-border px-2 py-0.5 font-mono text-[10px]">
                    {m.approved ? 'APPROVED' : m.status}
                  </span>
                </div>
                <p className="truncate text-xs text-muted-foreground">
                  {m.authorCredit} ·{' '}
                  <a
                    href={m.licenseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-primary"
                  >
                    {m.licenseName}
                  </a>
                </p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="flex-1" onClick={() => toggleStatus(m.id, 'APPROVE')}>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Approve
                </Button>
                <Button size="sm" variant="outline" className="flex-1" onClick={() => toggleStatus(m.id, 'HIDE')}>
                  <EyeOff className="h-3.5 w-3.5 text-amber-600" />
                  Hide
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
