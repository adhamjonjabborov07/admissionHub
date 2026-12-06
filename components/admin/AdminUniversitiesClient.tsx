'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Edit3,
  Trash2,
  ShieldCheck,
  Download,
  Upload,
} from 'lucide-react';
import type { UniversitySummary } from '@/lib/types';
import { formatDateShort, formatUSD, safeJsonParseArray } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Modal } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { DataStatusBadge } from '@/components/university/DataStatusBadge';
import { AdminUniDetailsModal } from '@/components/admin/AdminUniDetailsModal';

interface UniFormState {
  id?: string;
  slug: string;
  nameUz: string;
  nameRu: string;
  nameEn: string;
  country: string;
  city: string;
  website: string;
  logoUrl: string;
  rankPosition: string;
  rankingName: string;
  rankingYear: string;
  rankingSourceUrl: string;
  type: 'PUBLIC' | 'PRIVATE';
  descriptionUz: string;
  descriptionRu: string;
  descriptionEn: string;
  tuitionMinUSD: string;
  tuitionMaxUSD: string;
  tuitionDomesticUZS: string;
  tuitionDomesticAcademicYear: string;
  tuitionInternationalUSD: string;
  tuitionInternationalAcademicYear: string;
  livingCostUSD: string;
  applicationFeeUSD: string;
  applicationFeeUSDAcademicYear: string;
  applicationFeeUZS: string;
  applicationFeeUZSAcademicYear: string;
  acceptanceRatePercent: string;
  languageOfInstruction: string;
  scholarshipsText: string;
  financialAidAvailable: boolean;
  sourceUrl: string;
  dataStatus: 'VERIFIED' | 'UNVERIFIED';
  minIELTS: string;
  minTOEFL: string;
  minSAT: string;
  minDTM: string;
  minGPA: string;
  requiredDocumentsText: string;
  programs: Array<{
    name: string;
    degreeLevel: 'BACHELOR';
    durationYears: number;
    majorCategory?: string | null;
    department?: string | null;
    languageOfInstruction?: string | null;
    programSpecificRequirements?: string | null;
    tuitionPerYearUSD?: number | null;
    programTuitionNote?: string | null;
    academicYear?: string | null;
    programUrl?: string | null;
    subjectRankNote?: string | null;
    isStrongIn?: boolean;
  }>;
  deadlines: Array<{ roundName: string; closesAt: string; notes: string }>;
  admissionSteps: Array<{
    order: number;
    titleUz: string;
    titleRu: string;
    titleEn: string;
    descriptionUz: string;
    descriptionRu: string;
    descriptionEn: string;
  }>;
}

const emptyForm = (): UniFormState => ({
  slug: '',
  nameUz: '',
  nameRu: '',
  nameEn: '',
  country: 'Uzbekistan',
  city: 'Tashkent',
  website: 'https://',
  logoUrl: '',
  rankPosition: '',
  rankingName: 'QS',
  rankingYear: '2026',
  rankingSourceUrl: '',
  type: 'PUBLIC',
  descriptionUz: '',
  descriptionRu: '',
  descriptionEn: '',
  tuitionMinUSD: '',
  tuitionMaxUSD: '',
  tuitionDomesticUZS: '',
  tuitionDomesticAcademicYear: '',
  tuitionInternationalUSD: '',
  tuitionInternationalAcademicYear: '',
  livingCostUSD: '',
  applicationFeeUSD: '',
  applicationFeeUSDAcademicYear: '',
  applicationFeeUZS: '',
  applicationFeeUZSAcademicYear: '',
  acceptanceRatePercent: '',
  languageOfInstruction: 'English',
  scholarshipsText: '',
  financialAidAvailable: false,
  sourceUrl: 'https://',
  dataStatus: 'UNVERIFIED',
  minIELTS: '',
  minTOEFL: '',
  minSAT: '',
  minDTM: '',
  minGPA: '',
  requiredDocumentsText: 'Passport copy\nHigh school diploma & transcript',
  programs: [{ name: 'Computer Science', degreeLevel: 'BACHELOR', durationYears: 4 }],
  deadlines: [{ roundName: 'Regular', closesAt: '2027-06-15', notes: '' }],
  admissionSteps: [
    {
      order: 1,
      titleUz: 'Onlayn ariza',
      titleRu: 'Онлайн-заявка',
      titleEn: 'Online Application',
      descriptionUz: 'Rasmiy portalda ro‘yxatdan o‘ting.',
      descriptionRu: 'Зарегистрируйтесь на официальном портале.',
      descriptionEn: 'Register and submit documents on the official portal.',
    },
  ],
});

export function AdminUniversitiesClient({
  initialItems,
}: {
  initialItems: UniversitySummary[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [items, setItems] = React.useState(initialItems);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [verifyTarget, setVerifyTarget] = React.useState<UniversitySummary | null>(null);
  const [detailsTarget, setDetailsTarget] = React.useState<UniversitySummary | null>(null);
  const [verifyUrl, setVerifyUrl] = React.useState('');
  const [importOpen, setImportOpen] = React.useState(false);
  const [importJson, setImportJson] = React.useState('');
  const [form, setForm] = React.useState<UniFormState>(emptyForm);
  const [saving, setSaving] = React.useState(false);

  const openCreate = () => {
    setForm(emptyForm());
    setModalOpen(true);
  };

  const openEdit = (u: UniversitySummary) => {
    setForm({
      id: u.id,
      slug: u.slug,
      nameUz: u.nameUz,
      nameRu: u.nameRu,
      nameEn: u.nameEn,
      country: u.country,
      city: u.city,
      website: u.website,
      logoUrl: u.logoUrl ?? '',
      rankPosition: u.rankPosition !== null ? String(u.rankPosition) : '',
      rankingName: u.rankingName ?? 'QS',
      rankingYear: u.rankingYear !== null ? String(u.rankingYear) : '2026',
      rankingSourceUrl: u.rankingSourceUrl ?? '',
      type: u.type === 'PRIVATE' ? 'PRIVATE' : 'PUBLIC',
      descriptionUz: u.descriptionUz,
      descriptionRu: u.descriptionRu,
      descriptionEn: u.descriptionEn,
      tuitionMinUSD: u.tuitionMinUSD !== null ? String(u.tuitionMinUSD) : '',
      tuitionMaxUSD: u.tuitionMaxUSD !== null ? String(u.tuitionMaxUSD) : '',
      tuitionDomesticUZS: u.tuitionDomesticUZS !== null ? String(u.tuitionDomesticUZS) : '',
      tuitionDomesticAcademicYear: u.tuitionDomesticAcademicYear ?? '',
      tuitionInternationalUSD: u.tuitionInternationalUSD !== null ? String(u.tuitionInternationalUSD) : '',
      tuitionInternationalAcademicYear: u.tuitionInternationalAcademicYear ?? '',
      livingCostUSD: u.livingCostUSD !== null ? String(u.livingCostUSD) : '',
      applicationFeeUSD: u.applicationFeeUSD !== null ? String(u.applicationFeeUSD) : '',
      applicationFeeUSDAcademicYear: u.applicationFeeUSDAcademicYear ?? '',
      applicationFeeUZS: u.applicationFeeUZS !== null ? String(u.applicationFeeUZS) : '',
      applicationFeeUZSAcademicYear: u.applicationFeeUZSAcademicYear ?? '',
      acceptanceRatePercent:
        u.acceptanceRatePercent !== null ? String(u.acceptanceRatePercent) : '',
      languageOfInstruction: u.languageOfInstruction,
      scholarshipsText: u.scholarshipsText ?? '',
      financialAidAvailable: u.financialAidAvailable,
      sourceUrl: u.sourceUrl,
      dataStatus: u.dataStatus === 'VERIFIED' ? 'VERIFIED' : 'UNVERIFIED',
      minIELTS: u.requirement?.minIELTS !== null && u.requirement?.minIELTS !== undefined ? String(u.requirement.minIELTS) : '',
      minTOEFL: u.requirement?.minTOEFL !== null && u.requirement?.minTOEFL !== undefined ? String(u.requirement.minTOEFL) : '',
      minSAT: u.requirement?.minSAT !== null && u.requirement?.minSAT !== undefined ? String(u.requirement.minSAT) : '',
      minDTM: u.requirement?.minDTM !== null && u.requirement?.minDTM !== undefined ? String(u.requirement.minDTM) : '',
      minGPA: u.requirement?.minGPA !== null && u.requirement?.minGPA !== undefined ? String(u.requirement.minGPA) : '',
      requiredDocumentsText: safeJsonParseArray(u.requirement?.requiredDocuments).join('\n'),
      programs: u.programs.map((p) => ({
        name: p.name,
        degreeLevel: 'BACHELOR' as const,
        durationYears: p.durationYears,
        majorCategory: p.majorCategory,
        department: p.department,
        languageOfInstruction: p.languageOfInstruction,
        programSpecificRequirements: p.programSpecificRequirements,
        tuitionPerYearUSD: p.tuitionPerYearUSD,
        programTuitionNote: p.programTuitionNote,
        academicYear: p.academicYear,
        programUrl: p.programUrl,
        subjectRankNote: p.subjectRankNote,
        isStrongIn: p.isStrongIn,
      })),
      deadlines: u.deadlines.map((d) => ({
        roundName: d.roundName,
        closesAt: d.closesAt.slice(0, 10),
        notes: d.notes ?? '',
      })),
      admissionSteps: u.admissionSteps.map((s) => ({
        order: s.order,
        titleUz: s.titleUz,
        titleRu: s.titleRu,
        titleEn: s.titleEn,
        descriptionUz: s.descriptionUz,
        descriptionRu: s.descriptionRu,
        descriptionEn: s.descriptionEn,
      })),
    });
    setModalOpen(true);
  };

  const toNumOrNull = (val: string) => (val.trim() === '' ? null : Number(val));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      slug: form.slug.trim(),
      nameUz: form.nameUz.trim(),
      nameRu: form.nameRu.trim(),
      nameEn: form.nameEn.trim(),
      country: form.country.trim(),
      city: form.city.trim(),
      website: form.website.trim(),
      logoUrl: form.logoUrl.trim() || null,
      rankPosition: toNumOrNull(form.rankPosition),
      rankingName: form.rankingName.trim() || null,
      rankingYear: toNumOrNull(form.rankingYear),
      rankingSourceUrl: form.rankingSourceUrl.trim() || null,
      type: form.type,
      descriptionUz: form.descriptionUz.trim(),
      descriptionRu: form.descriptionRu.trim(),
      descriptionEn: form.descriptionEn.trim(),
      tuitionMinUSD: toNumOrNull(form.tuitionMinUSD),
      tuitionMaxUSD: toNumOrNull(form.tuitionMaxUSD),
      tuitionDomesticUZS: toNumOrNull(form.tuitionDomesticUZS),
      tuitionDomesticAcademicYear: form.tuitionDomesticAcademicYear.trim() || null,
      tuitionInternationalUSD: toNumOrNull(form.tuitionInternationalUSD),
      tuitionInternationalAcademicYear: form.tuitionInternationalAcademicYear.trim() || null,
      livingCostUSD: toNumOrNull(form.livingCostUSD),
      applicationFeeUSD: toNumOrNull(form.applicationFeeUSD),
      applicationFeeUSDAcademicYear: form.applicationFeeUSDAcademicYear.trim() || null,
      applicationFeeUZS: toNumOrNull(form.applicationFeeUZS),
      applicationFeeUZSAcademicYear: form.applicationFeeUZSAcademicYear.trim() || null,
      acceptanceRatePercent: toNumOrNull(form.acceptanceRatePercent),
      languageOfInstruction: form.languageOfInstruction.trim(),
      scholarshipsText: form.scholarshipsText.trim() || null,
      financialAidAvailable: form.financialAidAvailable,
      sourceUrl: form.sourceUrl.trim(),
      dataStatus: form.dataStatus,
      requirement: {
        minIELTS: toNumOrNull(form.minIELTS),
        minTOEFL: toNumOrNull(form.minTOEFL),
        minSAT: toNumOrNull(form.minSAT),
        minDTM: toNumOrNull(form.minDTM),
        minGPA: toNumOrNull(form.minGPA),
        requiredDocuments: form.requiredDocumentsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      },
      programs: form.programs.filter((p) => p.name.trim().length > 1),
      deadlines: form.deadlines
        .filter((d) => d.roundName.trim() && d.closesAt)
        .map((d) => ({
          roundName: d.roundName.trim(),
          closesAt: new Date(d.closesAt).toISOString(),
          notes: d.notes.trim() || null,
        })),
      admissionSteps: form.admissionSteps.filter((s) => s.titleEn.trim()),
    };

    const url = form.id
      ? `/api/admin/universities/${form.id}`
      : '/api/admin/universities';
    const method = form.id ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setSaving(false);

    if (!res.ok) {
      toast(data.error || 'Failed to save', 'error');
      return;
    }

    if (form.id) {
      setItems((prev) => prev.map((x) => (x.id === form.id ? data.item : x)));
    } else {
      setItems((prev) => [data.item, ...prev]);
    }
    setModalOpen(false);
    toast('University saved', 'success');
    router.refresh();
  };

  const handleDelete = async (u: UniversitySummary) => {
    if (!window.confirm(`Delete ${u.nameEn}?`)) return;
    const res = await fetch(`/api/admin/universities/${u.id}`, { method: 'DELETE' });
    if (res.ok) {
      setItems((prev) => prev.filter((x) => x.id !== u.id));
      toast('Deleted', 'info');
      router.refresh();
    }
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyTarget) return;
    const res = await fetch(`/api/admin/universities/${verifyTarget.id}/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sourceUrl: verifyUrl, dataStatus: 'VERIFIED' }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || 'Verify failed', 'error');
      return;
    }
    setItems((prev) =>
      prev.map((x) =>
        x.id === verifyTarget.id
          ? {
              ...x,
              dataStatus: 'VERIFIED',
              sourceUrl: verifyUrl,
              lastVerifiedAt: new Date().toISOString(),
            }
          : x
      )
    );
    setVerifyTarget(null);
    toast('Marked as VERIFIED', 'success');
    router.refresh();
  };

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsed = JSON.parse(importJson);
      const res = await fetch('/api/admin/universities/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Import failed', 'error');
        return;
      }
      toast(`Imported ${data.imported} records`, 'success');
      setImportOpen(false);
      setImportJson('');
      const refreshed = await fetch('/api/admin/universities').then((r) => r.json());
      if (Array.isArray(refreshed.items)) setItems(refreshed.items);
      router.refresh();
    } catch {
      toast('Invalid JSON format', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Manage Universities ({items.length})</h1>
        <div className="flex flex-wrap gap-2">
          <a
            href="/api/admin/universities/export?format=json"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold hover:bg-muted"
          >
            <Download className="h-4 w-4" />
            JSON
          </a>
          <a
            href="/api/admin/universities/export?format=csv"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold hover:bg-muted"
          >
            <Download className="h-4 w-4" />
            CSV
          </a>
          <Button variant="outline" size="sm" onClick={() => setImportOpen(true)}>
            <Upload className="h-4 w-4" />
            Import JSON
          </Button>
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add University
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Universities Table</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs uppercase text-muted-foreground">
              <tr>
                <th className="py-3 pr-4">Name</th>
                <th className="py-3 pr-4">Location</th>
                <th className="py-3 pr-4">Tuition</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Verified</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 pr-4">
                    <div className="font-semibold">{u.nameEn}</div>
                    <div className="text-xs text-muted-foreground">{u.slug}</div>
                  </td>
                  <td className="py-3 pr-4 text-xs">
                    {u.city}, {u.country}
                  </td>
                  <td className="py-3 pr-4 text-xs font-medium">
                    {formatUSD(u.tuitionMinUSD, 'Unverified')}
                  </td>
                  <td className="py-3 pr-4">
                    <DataStatusBadge
                      dataStatus={u.dataStatus}
                      lastVerifiedAt={u.lastVerifiedAt}
                    />
                  </td>
                  <td className="py-3 pr-4 text-xs text-muted-foreground">
                    {formatDateShort(u.lastVerifiedAt, 'en')}
                  </td>
                  <td className="py-3">
                    <div className="flex justify-end gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setVerifyTarget(u);
                          setVerifyUrl(u.sourceUrl);
                        }}
                        title="Mark as Verified"
                      >
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                        Verify
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDetailsTarget(u)}
                        title="Edit Campus Life & Location"
                      >
                        Campus/Geo
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEdit(u)}
                        aria-label={`Edit ${u.nameEn}`}
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(u)}
                        aria-label={`Delete ${u.nameEn}`}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? `Edit: ${form.nameEn}` : 'Add University'}
        className="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold">Slug *</label>
              <Input
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="tashkent-tech-uni"
              />
            </div>
            <div>
              <label className="text-xs font-semibold">Type *</label>
              <Select
                value={form.type}
                onChange={(e) =>
                  setForm({ ...form, type: e.target.value as 'PUBLIC' | 'PRIVATE' })
                }
              >
                <option value="PUBLIC">PUBLIC</option>
                <option value="PRIVATE">PRIVATE</option>
              </Select>
            </div>
            <div>
              <label className="text-xs font-semibold">Name (UZ) *</label>
              <Input
                required
                value={form.nameUz}
                onChange={(e) => setForm({ ...form, nameUz: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">Name (RU) *</label>
              <Input
                required
                value={form.nameRu}
                onChange={(e) => setForm({ ...form, nameRu: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">Name (EN) *</label>
              <Input
                required
                value={form.nameEn}
                onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">Language of Instruction *</label>
              <Input
                required
                value={form.languageOfInstruction}
                onChange={(e) => setForm({ ...form, languageOfInstruction: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">Country *</label>
              <Input
                required
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">City *</label>
              <Input
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">Website *</label>
              <Input
                required
                type="url"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">QS Rank #</label>
              <Input
                type="number"
                value={form.rankPosition}
                onChange={(e) => setForm({ ...form, rankPosition: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">Manual Logo URL</label>
              <Input
                value={form.logoUrl}
                onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                placeholder="/logos/mit.png or https://..."
              />
            </div>
            <div>
              <label className="text-xs font-semibold">Official Source URL *</label>
              <Input
                required
                type="url"
                value={form.sourceUrl}
                onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="text-xs font-semibold">Description (UZ) *</label>
              <Textarea
                required
                value={form.descriptionUz}
                onChange={(e) => setForm({ ...form, descriptionUz: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">Description (RU) *</label>
              <Textarea
                required
                value={form.descriptionRu}
                onChange={(e) => setForm({ ...form, descriptionRu: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">Description (EN) *</label>
              <Textarea
                required
                value={form.descriptionEn}
                onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <label className="text-xs font-semibold">Tuition Min (USD)</label>
              <Input
                type="number"
                value={form.tuitionMinUSD}
                onChange={(e) => setForm({ ...form, tuitionMinUSD: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">Tuition Max (USD)</label>
              <Input
                type="number"
                value={form.tuitionMaxUSD}
                onChange={(e) => setForm({ ...form, tuitionMaxUSD: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">App Fee (USD)</label>
              <Input
                type="number"
                value={form.applicationFeeUSD}
                onChange={(e) => setForm({ ...form, applicationFeeUSD: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">App Fee USD Year</label>
              <Input
                value={form.applicationFeeUSDAcademicYear}
                placeholder="2025/2026"
                onChange={(e) =>
                  setForm({ ...form, applicationFeeUSDAcademicYear: e.target.value })
                }
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="text-xs font-semibold">Domestic Tuition (UZS)</label>
              <Input
                type="number"
                value={form.tuitionDomesticUZS}
                onChange={(e) => setForm({ ...form, tuitionDomesticUZS: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">Domestic Tuition Year</label>
              <Input
                value={form.tuitionDomesticAcademicYear}
                placeholder="2025/2026"
                onChange={(e) =>
                  setForm({ ...form, tuitionDomesticAcademicYear: e.target.value })
                }
              />
            </div>
            <div>
              <label className="text-xs font-semibold">International Tuition (USD)</label>
              <Input
                type="number"
                value={form.tuitionInternationalUSD}
                onChange={(e) => setForm({ ...form, tuitionInternationalUSD: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">Intl Tuition Year</label>
              <Input
                value={form.tuitionInternationalAcademicYear}
                placeholder="2025/2026"
                onChange={(e) =>
                  setForm({ ...form, tuitionInternationalAcademicYear: e.target.value })
                }
              />
            </div>
            <div>
              <label className="text-xs font-semibold">App Fee (UZS)</label>
              <Input
                type="number"
                value={form.applicationFeeUZS}
                onChange={(e) => setForm({ ...form, applicationFeeUZS: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">App Fee UZS Year</label>
              <Input
                value={form.applicationFeeUZSAcademicYear}
                placeholder="2025/2026"
                onChange={(e) =>
                  setForm({ ...form, applicationFeeUZSAcademicYear: e.target.value })
                }
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold">Data Status</label>
              <Select
                value={form.dataStatus}
                onChange={(e) =>
                  setForm({ ...form, dataStatus: e.target.value as 'VERIFIED' | 'UNVERIFIED' })
                }
              >
                <option value="VERIFIED">VERIFIED</option>
                <option value="UNVERIFIED">UNVERIFIED</option>
              </Select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-5">
            <div>
              <label className="text-xs font-semibold">Min IELTS</label>
              <Input
                type="number"
                step="0.5"
                value={form.minIELTS}
                onChange={(e) => setForm({ ...form, minIELTS: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">Min TOEFL</label>
              <Input
                type="number"
                value={form.minTOEFL}
                onChange={(e) => setForm({ ...form, minTOEFL: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">Min SAT</label>
              <Input
                type="number"
                value={form.minSAT}
                onChange={(e) => setForm({ ...form, minSAT: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">Min DTM</label>
              <Input
                type="number"
                value={form.minDTM}
                onChange={(e) => setForm({ ...form, minDTM: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">Min GPA (4.0)</label>
              <Input
                type="number"
                step="0.1"
                value={form.minGPA}
                onChange={(e) => setForm({ ...form, minGPA: e.target.value })}
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={form.financialAidAvailable}
              onChange={(e) =>
                setForm({ ...form, financialAidAvailable: e.target.checked })
              }
              className="h-4 w-4 accent-primary"
            />
            Financial Aid / Scholarships Available
          </label>

          <div>
            <label className="text-xs font-semibold">Scholarships Text</label>
            <Textarea
              value={form.scholarshipsText}
              onChange={(e) => setForm({ ...form, scholarshipsText: e.target.value })}
              className="min-h-[60px]"
            />
          </div>

          <div>
            <label className="text-xs font-semibold">Required Documents (one per line)</label>
            <Textarea
              value={form.requiredDocumentsText}
              onChange={(e) => setForm({ ...form, requiredDocumentsText: e.target.value })}
              className="min-h-[70px]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save University'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Inline Verify Modal */}
      <Modal
        open={Boolean(verifyTarget)}
        onClose={() => setVerifyTarget(null)}
        title={`Verify: ${verifyTarget?.nameEn ?? ''}`}
      >
        <form onSubmit={handleVerifySubmit} className="space-y-4">
          <p className="text-xs text-muted-foreground">
            Provide the exact official source URL you checked today before marking as VERIFIED.
          </p>
          <Input
            required
            type="url"
            value={verifyUrl}
            onChange={(e) => setVerifyUrl(e.target.value)}
            placeholder="https://official.edu/admissions"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setVerifyTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="emerald">
              Confirm Verified
            </Button>
          </div>
        </form>
      </Modal>

      {/* Campus Life & Location Modal */}
      <AdminUniDetailsModal
        university={detailsTarget}
        onClose={() => setDetailsTarget(null)}
        onSaved={async () => {
          const refreshed = await fetch('/api/admin/universities').then((r) => r.json());
          if (Array.isArray(refreshed.items)) setItems(refreshed.items);
          router.refresh();
        }}
      />

      {/* Import JSON Modal */}
      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import Universities (JSON Array)"
      >
        <form onSubmit={handleImport} className="space-y-4">
          <Textarea
            required
            value={importJson}
            onChange={(e) => setImportJson(e.target.value)}
            placeholder='[{"slug":"...", "nameUz":"...", ...}]'
            className="min-h-[180px] font-mono text-xs"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setImportOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Import</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
