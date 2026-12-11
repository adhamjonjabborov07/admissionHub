import { GraduationCap, ShieldCheck, Calendar, Award, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { FitBadge } from '@/components/university/FitBadge';
import { DataStatusBadge } from '@/components/university/DataStatusBadge';
import { RequirementRow } from '@/components/university/RequirementRow';
import { Timeline, Stepper } from '@/components/university/Timeline';
import { CountUp, MotionLine, MotionWords } from '@/components/motion/MotionPrimitives';
import { AssistantLauncher } from '@/components/motion/AssistantLauncher';

export default function DesignSystemPage() {
  return (
    <div className="container mx-auto max-w-7xl space-y-10 px-4 py-10">
      <div className="border-b border-border pb-6">
        <Badge>Design System</Badge>
        <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tighter text-foreground">
          Bento + Neo-Swiss System
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Off-white #F6F5F1 / near-black #0E0E0E, single signal orange #FF4F1F accent, Inter Tight +
          Inter + JetBrains Mono, 1px hairline borders, rounded-3xl bento tiles, 1.5px stroke icons.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Motion</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="bento-tile space-y-4">
            <h3 className="font-bold"><MotionWords text="Motion in the admissions catalog" /></h3>
            <div className="font-mono text-3xl"><CountUp value={116} /></div>
            <MotionLine />
            <DataStatusBadge dataStatus="VERIFIED" />
            <Skeleton className="h-8 w-full" />
            <div data-motion="clip" className="rounded-2xl bg-primary p-5 font-semibold text-primary-foreground">Photo reveal</div>
          </div>
          <div className="bento-tile space-y-4">
            <FitBadge fit="STRONG" className="motion-pop" />
            <div data-featured-card className="space-y-2">
              <div className="featured-flip-sheet"><span data-featured-front>Campus photo and name</span><span data-featured-back id="design-flip">IELTS · SAT · GPA</span></div>
              <button type="button" aria-controls="design-flip" aria-pressed="false" data-featured-flip className="min-h-11 rounded-lg border px-3">Flip card</button>
            </div>
            <a className="block underline" href="/#featured-title">Featured carousel and shared photo transition</a>
            <a className="block underline" href="/settings">Reduce motion settings</a>
          </div>
        </div>
        <AssistantLauncher label="Preview a streamed answer" topics={[['/methodology', 'Where does the data come from?', 'UniPath uses official university pages and published rankings. Each verified admissions fact includes a source link.']]} />
      </section>

      {/* Color & Type Tokens */}
      <section className="space-y-4">
        <div className="bento-label">01 / Tokens</div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="bento-tile space-y-3">
            <span className="bento-label">Background</span>
            <div className="h-14 rounded-2xl border border-border bg-[#F6F5F1]" />
            <div className="font-mono text-xs font-bold">#F6F5F1 · Paper</div>
          </div>
          <div className="bento-tile space-y-3">
            <span className="bento-label">Foreground / Dark</span>
            <div className="h-14 rounded-2xl border border-border bg-[#0E0E0E]" />
            <div className="font-mono text-xs font-bold">#0E0E0E · Ink</div>
          </div>
          <div className="bento-tile space-y-3">
            <span className="bento-label">Signal Accent</span>
            <div className="h-14 rounded-2xl bg-[#FF4F1F]" />
            <div className="font-mono text-xs font-bold">#FF4F1F · Signal Orange</div>
          </div>
          <div className="bento-tile space-y-3">
            <span className="bento-label">Typography</span>
            <div className="font-display text-2xl font-extrabold tracking-tight">Inter Tight</div>
            <div className="font-mono text-xs text-muted-foreground">
              Inter Body · JetBrains Mono 2025/2026
            </div>
          </div>
        </div>
      </section>

      {/* Bento Grid Sizes Demo */}
      <section className="space-y-4 border-t border-border pt-8">
        <div className="bento-label">02 / Bento Tile Sizes (4-col / 2-col / 1-col)</div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="bento-tile sm:col-span-2 flex flex-col justify-between gap-3">
            <span className="bento-label">Tile 2×1 · Header / Overview</span>
            <div className="font-display text-2xl font-extrabold tracking-tight">
              Inha University in Tashkent
            </div>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <Globe className="h-4 w-4 text-primary" strokeWidth={1.5} />
              <span>Tashkent, Uzbekistan · Bachelor&apos;s only</span>
            </div>
          </div>

          <div className="bento-tile flex flex-col justify-between gap-3">
            <span className="bento-label">Tile 1×1 · Tuition</span>
            <div>
              <div className="font-mono text-2xl font-bold">40,400,000 UZS</div>
              <div className="font-mono text-[11px] text-muted-foreground">2025/2026</div>
            </div>
          </div>

          <div className="bento-tile flex flex-col justify-between gap-3">
            <span className="bento-label">Tile 1×1 · Unknown / Null</span>
            <div className="text-base font-medium text-muted-foreground">Tasdiqlanmagan</div>
          </div>

          <div className="bento-tile sm:col-span-2 lg:row-span-2 flex flex-col gap-3">
            <span className="bento-label">Tile 2×2 · Timeline</span>
            <Timeline
              steps={[
                {
                  order: 1,
                  title: 'Onlayn ariza',
                  description: 'Rasmiy qabul portalida shaxsiy kabinet ochish.',
                },
                {
                  order: 2,
                  title: 'Kirish imtihoni',
                  description: 'Matematika va fizika bo‘yicha yozma imtihon.',
                },
              ]}
            />
          </div>

          <div className="bento-tile lg:row-span-2 flex flex-col justify-between gap-3">
            <span className="bento-label">Tile 1×2 · Documents</span>
            <div className="space-y-2 text-xs">
              <div className="rounded-2xl border border-border bg-background p-3">Passport copy</div>
              <div className="rounded-2xl border border-border bg-background p-3">
                Attestat / Diplom
              </div>
              <div className="rounded-2xl border border-border bg-background p-3">
                IELTS sertifikati
              </div>
            </div>
          </div>

          <div className="bento-tile flex flex-col justify-between gap-3">
            <span className="bento-label flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
              Tile 1×1 · Icons (1.5px)
            </span>
            <div className="flex items-center gap-3 text-foreground">
              <GraduationCap className="h-5 w-5" strokeWidth={1.5} />
              <ShieldCheck className="h-5 w-5 text-emerald-600" strokeWidth={1.5} />
              <Award className="h-5 w-5 text-primary" strokeWidth={1.5} />
            </div>
          </div>

          <div className="bento-tile flex flex-col justify-between gap-3">
            <span className="bento-label">Tile 1×1 · Fit</span>
            <FitBadge fit="STRONG" />
          </div>
        </div>
      </section>

      {/* Interactive Controls & Badges */}
      <section className="space-y-4 border-t border-border pt-8">
        <div className="bento-label">03 / Controls & Semantic Fit Badges</div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="bento-tile space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button>Primary (#FF4F1F)</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
            </div>
            <div className="flex flex-wrap gap-2">
              <FitBadge fit="STRONG" />
              <FitBadge fit="BORDERLINE" />
              <FitBadge fit="LOW" />
              <FitBadge fit="INSUFFICIENT_DATA" />
            </div>
            <div className="flex flex-wrap gap-2">
              <DataStatusBadge dataStatus="VERIFIED" lastVerifiedAt={new Date()} />
              <DataStatusBadge dataStatus="UNVERIFIED" lastVerifiedAt={new Date('2025-01-01')} />
            </div>
          </div>

          <div className="bento-tile space-y-3">
            <Stepper steps={['Akademik', 'Imtihonlar', 'Yutuqlar', 'Afzalliklar']} currentStep={1} />
            <RequirementRow
              item={{
                key: 'english',
                status: 'MET',
                hardRequirement: true,
                applicable: true,
                studentValue: 'IELTS 6.5',
                requiredValue: 'IELTS 6.0',
              }}
            />
            <RequirementRow
              item={{
                key: 'standardizedTest',
                status: 'CLOSE',
                hardRequirement: true,
                applicable: true,
                studentValue: 'SAT 1190',
                requiredValue: 'SAT 1240',
              }}
            />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 border-t border-border pt-8 md:grid-cols-2">
        <div className="bento-tile space-y-3">
          <span className="bento-label">Inputs & Skeletons</span>
          <Input placeholder="Universitet qidirish..." />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
        <EmptyState
          icon={GraduationCap}
          title="Mos universitet topilmadi"
          description="Filtrlarni tozalang yoki boshqa mamlakatni tanlang."
          action={<Button variant="outline">Tozalash</Button>}
        />
      </section>
    </div>
  );
}
