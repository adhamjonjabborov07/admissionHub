import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { essaySubmissionCreateSchema } from '@/lib/validations';
import {
  checkRateLimit,
  computeTextSimilarity,
  detectPiiOrProfanity,
  sanitizePlainText,
} from '@/lib/moderation';
import { getApprovedEssaysForUniversity } from '@/lib/universities-query';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const universityId = searchParams.get('universityId');
  if (!universityId) {
    return NextResponse.json({ error: 'universityId required' }, { status: 400 });
  }
  const yearNum = searchParams.get('year') ? Number(searchParams.get('year')) : null;
  const data = await getApprovedEssaysForUniversity(universityId, {
    program: searchParams.get('program'),
    year: yearNum && Number.isFinite(yearNum) ? yearNum : null,
    result: searchParams.get('result'),
    cursor: searchParams.get('cursor'),
    limit: 8,
  });
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!checkRateLimit(`essay:${user.id}`, 3, 60_000)) {
    return NextResponse.json({ error: 'Too many submissions, please wait' }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = essaySubmissionCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Validation failed' },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const cleanPrompt = sanitizePlainText(d.promptText);
  const cleanEssay = sanitizePlainText(d.essayText);
  const cleanProgram = sanitizePlainText(d.programName);

  const piiCheck = detectPiiOrProfanity(`${cleanPrompt}\n${cleanEssay}`);
  if (!piiCheck.ok) {
    return NextResponse.json({ error: piiCheck.reason }, { status: 400 });
  }

  const uni = await prisma.university.findUnique({
    where: { id: d.universityId },
    select: { id: true, website: true },
  });
  if (!uni) {
    return NextResponse.json({ error: 'University not found' }, { status: 404 });
  }

  // Plagiarism / duplicate check against active submissions
  const existingTexts = await prisma.essaySubmission.findMany({
    where: { withdrawnAt: null, status: { in: ['PENDING', 'APPROVED'] } },
    select: { essayText: true },
    take: 250,
  });
  for (const row of existingTexts) {
    if (computeTextSimilarity(cleanEssay, row.essayText) >= 0.65) {
      return NextResponse.json(
        { error: 'Matn mavjud essay bilan haddan tashqari o‘xshash (plagiat tekshiruvi).' },
        { status: 409 }
      );
    }
  }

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

  const created = await prisma.essaySubmission.create({
    data: {
      authorId: user.id,
      universityId: d.universityId,
      programName: cleanProgram,
      intakeYear: d.intakeYear,
      promptText: cleanPrompt,
      essayText: cleanEssay,
      admissionResult: d.admissionResult,
      anonymous: d.anonymous,
      authorDisplayName: d.anonymous ? null : user.name,
      consentAt: new Date(),
      verified: verifiedByEmail,
      status: 'PENDING',
    },
  });

  return NextResponse.json({ item: { id: created.id, status: created.status } }, { status: 201 });
}
