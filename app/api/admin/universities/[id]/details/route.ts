import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { adminDetailsUpdateSchema } from '@/lib/validations';

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { id } = await context.params;
  const uni = await prisma.university.findUnique({ where: { id } });
  if (!uni) {
    return NextResponse.json({ error: 'University not found' }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const parsed = adminDetailsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Validation failed' },
      { status: 400 }
    );
  }

  const { campusLife, location } = parsed.data;
  const now = new Date();

  if (campusLife) {
    await prisma.campusLife.upsert({
      where: { universityId: id },
      create: {
        universityId: id,
        housingAvailable: campusLife.housingAvailable ?? null,
        housingCostNote: campusLife.housingCostNote ?? null,
        housingAcademicYear: campusLife.housingAcademicYear ?? null,
        housingUrl: campusLife.housingUrl || null,
        diningNote: campusLife.diningNote ?? null,
        clubsCount: campusLife.clubsCount ?? null,
        sportsFacilities: campusLife.sportsFacilities ?? null,
        cityClimateSummary: campusLife.cityClimateSummary ?? null,
        safetySupportServices: campusLife.safetySupportServices ?? null,
        uzbekCommunityNote: campusLife.uzbekCommunityNote ?? null,
        uzbekCommunityUrl: campusLife.uzbekCommunityUrl || null,
        monthlyLivingCostNote: campusLife.monthlyLivingCostNote ?? null,
        monthlyLivingAcademicYear: campusLife.monthlyLivingAcademicYear ?? null,
        sourceUrl: campusLife.sourceUrl || null,
        retrievedAt: now,
      },
      update: {
        housingAvailable: campusLife.housingAvailable ?? null,
        housingCostNote: campusLife.housingCostNote ?? null,
        housingAcademicYear: campusLife.housingAcademicYear ?? null,
        housingUrl: campusLife.housingUrl || null,
        diningNote: campusLife.diningNote ?? null,
        clubsCount: campusLife.clubsCount ?? null,
        sportsFacilities: campusLife.sportsFacilities ?? null,
        cityClimateSummary: campusLife.cityClimateSummary ?? null,
        safetySupportServices: campusLife.safetySupportServices ?? null,
        uzbekCommunityNote: campusLife.uzbekCommunityNote ?? null,
        uzbekCommunityUrl: campusLife.uzbekCommunityUrl || null,
        monthlyLivingCostNote: campusLife.monthlyLivingCostNote ?? null,
        monthlyLivingAcademicYear: campusLife.monthlyLivingAcademicYear ?? null,
        sourceUrl: campusLife.sourceUrl || null,
        retrievedAt: now,
      },
    });
  }

  if (location) {
    await prisma.location.upsert({
      where: { universityId: id },
      create: {
        universityId: id,
        address: location.address ?? null,
        city: location.city,
        country: location.country,
        latitude: location.latitude ?? null,
        longitude: location.longitude ?? null,
        nearestAirport: location.nearestAirport ?? null,
        gettingThereNotes: location.gettingThereNotes ?? null,
        campusType: location.campusType ?? null,
        sourceUrl: location.sourceUrl || null,
        retrievedAt: now,
      },
      update: {
        address: location.address ?? null,
        city: location.city,
        country: location.country,
        latitude: location.latitude ?? null,
        longitude: location.longitude ?? null,
        nearestAirport: location.nearestAirport ?? null,
        gettingThereNotes: location.gettingThereNotes ?? null,
        campusType: location.campusType ?? null,
        sourceUrl: location.sourceUrl || null,
        retrievedAt: now,
      },
    });
  }

  revalidateTag('universities');
  revalidateTag(`university-${uni.slug}`);
  revalidatePath(`/universities/${uni.slug}`);
  revalidatePath('/map');

  return NextResponse.json({ ok: true });
}
