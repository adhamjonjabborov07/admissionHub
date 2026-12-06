import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { reviewCreateSchema } from '@/lib/validations';
import {
  checkRateLimit,
  detectPiiOrProfanity,
  sanitizePlainText,
} from '@/lib/moderation';
import { getApprovedReviewsForUniversity } from '@/lib/universities-query';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const universityId = searchParams.get('universityId');
  if (!universityId) {
    return NextResponse.json({ error: 'universityId required' }, { status: 400 });
  }
  const cursor = searchParams.get('cursor');
  const limit = Number(searchParams.get('limit') ?? '10');
  const data = await getApprovedReviewsForUniversity(
    universityId,
    cursor,
    Number.isFinite(limit) ? Math.min(20, Math.max(1, limit)) : 10
  );
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!checkRateLimit(`review:${user.id}`, 3, 60_000)) {
    return NextResponse.json({ error: 'Too many requests, please wait a minute' }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = reviewCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Validation failed' },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const cleanText = sanitizePlainText(d.text);
  const check = detectPiiOrProfanity(cleanText);
  if (!check.ok) {
    return NextResponse.json({ error: check.reason }, { status: 400 });
  }

  const uni = await prisma.university.findUnique({
    where: { id: d.universityId },
    select: { id: true, website: true },
  });
  if (!uni) {
    return NextResponse.json({ error: 'University not found' }, { status: 404 });
  }

  const existing = await prisma.review.findUnique({
    where: { userId_universityId: { userId: user.id, universityId: d.universityId } },
  });
  if (existing && !existing.deletedAt) {
    return NextResponse.json(
      { error: 'Siz ushbu universitetga allaqachon sharh qoldirgansiz' },
      { status: 409 }
    );
  }

  const overallRating =
    Math.round(
      ((d.teachingRating +
        d.campusLifeRating +
        d.intlSupportRating +
        d.valueRating +
        d.admissionsClarityRating) /
        5) *
        10
    ) / 10;

  let verifiedByEmail = false;
  try {
    const uniHost = new URL(uni.website).hostname.replace(/^www\./, '').toLowerCase();
    const userDomain = user.email.split('@')[1]?.toLowerCase() ?? '';
    if (uniHost && userDomain && (userDomain === uniHost || userDomain.endsWith(`.${uniHost}`))) {
      verifiedByEmail = true;
    }
  } catch {
    // ignore URL parse
  }

  const item = existing
    ? await prisma.review.update({
        where: { id: existing.id },
        data: {
          teachingRating: d.teachingRating,
          campusLifeRating: d.campusLifeRating,
          intlSupportRating: d.intlSupportRating,
          valueRating: d.valueRating,
          admissionsClarityRating: d.admissionsClarityRating,
          overallRating,
          text: cleanText,
          relationship: d.relationship,
          intakeYear: d.intakeYear,
          verified: verifiedByEmail,
          status: 'PENDING',
          deletedAt: null,
        },
      })
    : await prisma.review.create({
        data: {
          userId: user.id,
          universityId: d.universityId,
          teachingRating: d.teachingRating,
          campusLifeRating: d.campusLifeRating,
          intlSupportRating: d.intlSupportRating,
          valueRating: d.valueRating,
          admissionsClarityRating: d.admissionsClarityRating,
          overallRating,
          text: cleanText,
          relationship: d.relationship,
          intakeYear: d.intakeYear,
          verified: verifiedByEmail,
          status: 'PENDING',
        },
      });

  return NextResponse.json({ item }, { status: 201 });
}
