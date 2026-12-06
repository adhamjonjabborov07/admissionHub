'use client';

import * as React from 'react';
import Link from 'next/link';
import { Award, ArrowUpRight, Scale, X } from 'lucide-react';
import type { UniversityProgramSummary } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { formatUSD } from '@/lib/utils';

export function ProgramsTab({
  uniSlug,
  programs,
  degreeBachelorLabel,
  yearsLabel,
  unverifiedLabel,
}: {
  uniSlug: string;
  programs: UniversityProgramSummary[];
  degreeBachelorLabel: string;
  yearsLabel: string;
  unverifiedLabel: string;
}) {
  const [query, setQuery] = React.useState('');
  const [category, setCategory] = React.useState('ALL');
  const [compareIds, setCompareIds] = React.useState<string[]>([]);

  const categories = React.useMemo(
    () => Array.from(new Set(programs.map((p) => p.majorCategory).filter(Boolean))),
    [programs]
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return programs.filter((p) => {
      if (category !== 'ALL' && p.majorCategory !== category) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          (p.department?.toLowerCase().includes(q) ?? false) ||
          (p.curriculumHighlights?.toLowerCase().includes(q) ?? false) ||
          (p.programSpecificRequirements?.toLowerCase().includes(q) ?? false)
        );
      }
      return true;
    });
  }, [programs, category, query]);

  const toggleCompareProgram = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : [...prev.slice(1), id]
    );
  };

  const comparedPrograms = React.useMemo(
    () => compareIds.map((id) => programs.find((p) => p.id === id)).filter((p): p is UniversityProgramSummary => Boolean(p)),
    [compareIds, programs]
  );

  return (
    <div className="space-y-4">
      <div className="bento-tile space-y-4">
        <div className="flex flex-col gap-3 border-b border-border pb-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="bento-label">Yo&apos;nalishlar ({degreeBachelorLabel})</span>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {filtered.length} / {programs.length} ta bakalavriat dasturi
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Yo'nalish qidirish..."
              className="h-10 w-full text-xs sm:w-56"
            />
            {categories.length > 1 ? (
              <select
                aria-label="Major category filter"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-10 rounded-2xl border border-input bg-background px-3 text-xs font-medium"
              >
                <option value="ALL">Barcha sohalar</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            ) : null}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-sm font-medium text-muted-foreground">{unverifiedLabel}</div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((prog) => {
              const inCompare = compareIds.includes(prog.id);
              return (
                <div
                  key={prog.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-background p-4 text-sm"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="rounded-md border border-border bg-muted px-2 py-0.5 font-mono text-[10px] font-semibold">
                        {prog.majorCategory}
                      </span>
                      {prog.isStrongIn && prog.subjectRankNote ? (
                        <span className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
                          <Award className="h-3 w-3" strokeWidth={1.5} />
                          Strong in: {prog.subjectRankNote}
                        </span>
                      ) : null}
                    </div>

                    <Link
                      href={`/universities/${uniSlug}/programs/${prog.slug}`}
                      className="block font-display text-base font-bold text-foreground hover:text-primary"
                    >
                      {prog.name}
                    </Link>

                    {prog.department ? (
                      <div className="text-xs text-muted-foreground">{prog.department}</div>
                    ) : null}
                    {prog.curriculumHighlights ? (
                      <p className="line-clamp-2 text-xs text-muted-foreground">
                        {prog.curriculumHighlights}
                      </p>
                    ) : null}
                    {prog.programSpecificRequirements ? (
                      <p className="text-xs text-foreground">
                        <span className="font-semibold">Talab: </span>
                        {prog.programSpecificRequirements}
                      </p>
                    ) : null}
                    {prog.tuitionPerYearUSD !== null ? (
                      <div className="font-mono text-xs font-bold text-foreground">
                        {formatUSD(prog.tuitionPerYearUSD)} {prog.academicYear ? `(${prog.academicYear})` : ''}
                      </div>
                    ) : prog.programTuitionNote ? (
                      <div className="text-xs text-muted-foreground">{prog.programTuitionNote}</div>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5">
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {prog.durationYears} {yearsLabel}
                      {prog.languageOfInstruction ? ` · ${prog.languageOfInstruction}` : ''}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleCompareProgram(prog.id)}
                        aria-pressed={inCompare}
                        className={`inline-flex min-h-[36px] items-center gap-1 rounded-xl border px-2.5 text-[11px] font-semibold transition-colors ${
                          inCompare
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-card text-foreground hover:bg-muted'
                        }`}
                      >
                        <Scale className="h-3 w-3" strokeWidth={1.5} />
                        {inCompare ? 'Tanlandi' : 'Solishtirish'}
                      </button>
                      <Link
                        href={`/universities/${uniSlug}/programs/${prog.slug}`}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-foreground px-2.5 text-[11px] font-semibold text-background hover:opacity-90"
                      >
                        <span>Batafsil</span>
                        <ArrowUpRight className="h-3 w-3 text-primary" strokeWidth={1.5} />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {comparedPrograms.length > 0 ? (
        <div className="bento-tile space-y-3">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <span className="bento-label">Dasturlarni solishtirish ({comparedPrograms.length}/3)</span>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="text-xs font-semibold text-primary hover:underline"
            >
              Tozalash
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-xs">
              <thead className="border-b border-border">
                <tr>
                  <th className="py-2 pr-3 bento-label">Mezon</th>
                  {comparedPrograms.map((p) => (
                    <th key={p.id} className="py-2 pr-3 font-display font-bold">
                      <div className="flex items-center justify-between gap-2">
                        <span>{p.name}</span>
                        <button
                          type="button"
                          onClick={() => toggleCompareProgram(p.id)}
                          aria-label={`Remove ${p.name}`}
                        >
                          <X className="h-3.5 w-3.5 text-muted-foreground" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="py-2 pr-3 text-muted-foreground">Soha</td>
                  {comparedPrograms.map((p) => (
                    <td key={p.id} className="py-2 pr-3 font-medium">{p.majorCategory}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 pr-3 text-muted-foreground">Davomiyligi</td>
                  {comparedPrograms.map((p) => (
                    <td key={p.id} className="py-2 pr-3 font-mono">{p.durationYears} {yearsLabel}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 pr-3 text-muted-foreground">Kontrakt</td>
                  {comparedPrograms.map((p) => (
                    <td key={p.id} className="py-2 pr-3 font-mono">
                      {p.tuitionPerYearUSD !== null
                        ? `${formatUSD(p.tuitionPerYearUSD)}${p.academicYear ? ` (${p.academicYear})` : ''}`
                        : p.programTuitionNote || unverifiedLabel}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 pr-3 text-muted-foreground">Talablar</td>
                  {comparedPrograms.map((p) => (
                    <td key={p.id} className="py-2 pr-3">
                      {p.programSpecificRequirements || unverifiedLabel}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 pr-3 text-muted-foreground">Amaliyot / Co-op</td>
                  {comparedPrograms.map((p) => (
                    <td key={p.id} className="py-2 pr-3">
                      {p.coopInternshipInfo || "Ma'lumot yo'q"}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}
