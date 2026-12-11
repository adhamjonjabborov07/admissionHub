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
  altTextRu: string;
  altTextEn: string;
  title: string | null;
  assetKey: string | null;
  isPrimary: boolean;
  permissionNote: string | null;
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
  const [altTextRu, setAltTextRu] = React.useState('');
  const [altTextEn, setAltTextEn] = React.useState('');
  const [title, setTitle] = React.useState('');
  const [permissionNote, setPermissionNote] = React.useState('');
  const [status, setStatus] = React.useState('PENDING');
  const [nextCursor, setNextCursor] = React.useState<string | null>(null);
  const [sourceUrl, setSourceUrl] = React.useState('');
  const [licenseName, setLicenseName] = React.useState('CC BY-SA 4.0');
  const [licenseUrl, setLicenseUrl] = React.useState('https://creativecommons.org/licenses/by-sa/4.0/');
  const [authorCredit, setAuthorCredit] = React.useState('');

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const [mRes, uRes] = await Promise.all([
        fetch(`/api/admin/media?status=${status}`).then((r) => r.json()),
        fetch('/api/admin/universities').then((r) => r.json()),
      ]);
      if (Array.isArray(mRes.items)) setItems(mRes.items);
      setNextCursor(mRes.nextCursor ?? null);
      if (Array.isArray(uRes.items)) {
        setUnis(uRes.items);
        if (!universityId && uRes.items[0]) setUniversityId(uRes.items[0].id);
      }
    } finally {
      setLoading(false);
    }
  }, [universityId, status]);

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
      fd.set('altTextUz', altTextUz);
      fd.set('altTextRu', altTextRu);
      fd.set('altTextEn', altTextEn);
      fd.set('title', title);
      fd.set('permissionNote', permissionNote);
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
      toast('Photo queued for review', 'success');
      setFile(null);
      setAltTextUz('');
      setAuthorCredit('');
      await load();
    } finally {
      setUploading(false);
    }
  };

  const updatePhoto = async (id: string, action: string, fields: Record<string, string> = {}) => {
    const res = await fetch('/api/admin/media', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action, ...fields }),
    });
    if (!res.ok) {
      toast((await res.json().catch(() => null))?.error ?? 'Failed to update media', 'error');
      return;
    }
    toast('Media updated', 'success');
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="bento-label">Rights-Safe Media</p>
        <h1 className="font-display text-2xl font-bold">Campus Photos &amp; Licenses ({items.length})</h1>
      </div>

      <form onSubmit={handleUpload} className="bento-tile space-y-4">
        <h2 className="font-display text-lg font-bold">Upload a licensed photo for review</h2>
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
          <label className="text-xs">Photo title<Input required value={title} onChange={(event) => setTitle(event.target.value)} /></label>
          <label className="text-xs">Alt text (RU)<Input required value={altTextRu} onChange={(event) => setAltTextRu(event.target.value)} /></label>
          <label className="text-xs">Alt text (EN)<Input required value={altTextEn} onChange={(event) => setAltTextEn(event.target.value)} /></label>
          <label className="text-xs sm:col-span-2">Reuse permission for press-kit or personal uploads
            <Input value={permissionNote} onChange={(event) => setPermissionNote(event.target.value)} /></label>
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
              {uploading ? 'Processing...' : 'Queue photo'}
            </Button>
          </div>
        </div>
      </form>
      <label className="block max-w-72 text-sm">Review status
        <Select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="PENDING">Pending review</option><option value="APPROVED">Approved</option>
          <option value="REJECTED">Hidden or rejected</option><option value="">All photos</option>
        </Select>
      </label>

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
                      src={`/api/admin/media/preview/${m.id}`}
                      alt={m.altTextUz}
                      fill
                      sizes="360px"
                      unoptimized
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
                <a href={m.sourceUrl} className="break-words text-xs underline">{m.title || 'Original source page'}</a>
                {m.permissionNote && <p className="text-xs text-muted-foreground">{m.permissionNote}</p>}
              </div>
              <div className="flex flex-wrap gap-2">
                {!m.approved && <Button size="sm" variant="outline" onClick={() => updatePhoto(m.id, 'APPROVE')}>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Approve
                </Button>}
                {m.status !== 'REJECTED' && <Button size="sm" variant="outline" onClick={() => updatePhoto(m.id, 'HIDE')}>
                  <EyeOff className="h-3.5 w-3.5 text-amber-600" />
                  {m.approved ? 'Take down' : 'Reject'}
                </Button>}
                {m.approved && m.kind === 'PHOTO' && (
                  m.isPrimary ? <span className="self-center text-xs">Primary photo</span> : <>
                    <Button size="sm" variant="outline" onClick={() => updatePhoto(m.id, 'PRIMARY')}>Set primary</Button>
                    <Button size="sm" variant="outline" onClick={() => updatePhoto(m.id, 'MOVE_UP')}>Move earlier</Button>
                    <Button size="sm" variant="outline" onClick={() => updatePhoto(m.id, 'MOVE_DOWN')}>Move later</Button>
                  </>
                )}
              </div>
              <details className="text-sm">
                <summary className="cursor-pointer">Edit photo description</summary>
                <form className="mt-2 grid gap-2" onSubmit={(event) => {
                  event.preventDefault();
                  const values = new FormData(event.currentTarget);
                  void updatePhoto(m.id, 'EDIT', Object.fromEntries(Array.from(values, ([key, value]) => [key, String(value)])));
                }}>
                  <label>Title<Input name="title" defaultValue={m.title ?? m.caption ?? m.altTextEn} required /></label>
                  <label>UZ<Input name="altTextUz" defaultValue={m.altTextUz} required /></label>
                  <label>RU<Input name="altTextRu" defaultValue={m.altTextRu} required /></label>
                  <label>EN<Input name="altTextEn" defaultValue={m.altTextEn} required /></label>
                  <Button type="submit" size="sm" variant="outline">Save description</Button>
                </form>
              </details>
            </div>
          ))}
        </div>
      )}
      {!loading && nextCursor && <Button type="button" variant="outline" onClick={async () => {
        const result = await fetch(`/api/admin/media?status=${status}&cursor=${encodeURIComponent(nextCursor)}`).then((response) => response.json());
        if (Array.isArray(result.items)) setItems((previous) => [...previous, ...result.items]);
        setNextCursor(result.nextCursor ?? null);
      }}>Load more</Button>}
    </div>
  );
}
