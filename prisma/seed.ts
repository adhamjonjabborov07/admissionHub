import fs from 'node:fs';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { universityJsonSchema, type UniversityJson } from '../lib/university-data-schema';
import { slugifyProgramName } from '../lib/moderation';

const prisma = new PrismaClient();
const DATA_DIR = path.join(process.cwd(), 'data', 'universities');

export function loadUniversityJsonFiles(): UniversityJson[] {
  if (!fs.existsSync(DATA_DIR)) {
    throw new Error(`Missing directory: ${DATA_DIR}`);
  }
  const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.json')).sort();
  return files.map((file) => {
    const raw = JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8'));
    return universityJsonSchema.parse(raw);
  });
}

async function seedDemoAccounts() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@unipath.uz';
  const isProduction = process.env.NODE_ENV === 'production';
  const adminPassword = process.env.ADMIN_PASSWORD || (isProduction ? '' : 'AdminPassword2025!');
  if (adminPassword.length < 12 || (isProduction && adminPassword === 'AdminPassword2025!')) {
    throw new Error('Set a unique ADMIN_PASSWORD of at least 12 characters before seeding.');
  }
  const adminHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      role: 'ADMIN',
      passwordHash: adminHash,
    },
    create: {
      email: adminEmail,
      name: 'UniPath Admin',
      passwordHash: adminHash,
      role: 'ADMIN',
    },
  });

  if (!isProduction) {
    const studentHash = await bcrypt.hash('Student123!', 10);
    await prisma.user.upsert({
      where: { email: 'student@unipath.uz' },
      update: {},
      create: {
        email: 'student@unipath.uz',
        name: 'Azizbek Toshmatov',
        passwordHash: studentHash,
        role: 'USER',
        profile: {
          create: {
            gpa: 4.5,
            gpaScale: 5,
            ieltsOverall: 6.5,
            satTotal: 1280,
            dtmScore: 155,
            intendedMajor: 'Computer Science',
            intendedMajors: JSON.stringify(['Computer Science', 'Engineering']),
            targetCountries: JSON.stringify(['Uzbekistan', 'Kazakhstan', 'South Korea']),
            budgetMaxUSD: 5000,
            achievements: {
              create: [
                {
                  type: 'OLYMPIAD',
                  title: 'Respublika informatika olimpiadasi sovrindori',
                  level: 'NATIONAL',
                  year: 2026,
                  description: '3-o‘rin',
                },
              ],
            },
          },
        },
      },
    });
  }

}

async function main() {
  const universities = loadUniversityJsonFiles();
  const initialCatalog = process.argv.includes('--initial-catalog');
  console.log(`Seeding UniPath database (${universities.length} universities from /data/universities)...`);

  if (!initialCatalog) {
    if (/^postgres(?:ql)?:\/\//.test(process.env.DATABASE_URL ?? '')) {
      throw new Error('Use npm run db:seed -- --initial-catalog to seed a PostgreSQL catalog.');
    }
    await seedDemoAccounts();
    await prisma.university.deleteMany({
      where: { slug: { notIn: universities.map((u) => u.slug) } },
    });
  }

  for (const uni of universities) {
    const existing = await prisma.university.findUnique({
      where: { slug: uni.slug },
    });
    if (initialCatalog && existing) continue;

    const off = uni.officialInfo;
    const baseData = {
      slug: uni.slug,
      nameUz: uni.nameUz,
      nameRu: uni.nameRu,
      nameEn: uni.nameEn,
      country: uni.country,
      city: uni.city,
      website: uni.website,
      logoUrl: uni.logoUrl ?? null,
      type: uni.type,
      foundedYear: uni.foundedYear ?? null,
      studentsCount: uni.studentsCount ?? null,
      studentsCountYear: off?.studentsCountYear ?? null,
      internationalStudentShare: off?.internationalStudentShare ?? null,
      accreditation: off?.accreditation ?? null,
      admissionsEmail: off?.admissionsEmail ?? null,
      admissionsPhone: off?.admissionsPhone ?? null,
      internationalOfficeUrl: off?.internationalOfficeUrl ?? null,
      visaInfoUrl: off?.visaInfoUrl ?? null,
      housingUrl: off?.housingUrl ?? null,
      scholarshipPageUrl: off?.scholarshipPageUrl ?? null,
      contactAddress: off?.contactAddress ?? null,
      officialInfoSourceUrl: off?.sourceUrl ?? null,
      officialInfoRetrievedAt: off?.retrievedAt ? new Date(off.retrievedAt) : null,
      descriptionUz: uni.descriptionUz,
      descriptionRu: uni.descriptionRu,
      descriptionEn: uni.descriptionEn,
      rankPosition: uni.rankPosition ?? null,
      rankingName: uni.rankingName ?? null,
      rankingYear: uni.rankingYear ?? null,
      rankingSourceUrl: uni.rankingSourceUrl ?? null,
      tuitionMinUSD: uni.tuitionMinUSD ?? null,
      tuitionMaxUSD: uni.tuitionMaxUSD ?? null,
      tuitionDomesticUZS: uni.tuitionDomesticUZS ?? null,
      tuitionDomesticAcademicYear: uni.tuitionDomesticAcademicYear ?? null,
      tuitionInternationalUSD: uni.tuitionInternationalUSD ?? null,
      tuitionInternationalAcademicYear: uni.tuitionInternationalAcademicYear ?? null,
      livingCostUSD: uni.livingCostUSD ?? null,
      applicationFeeUSD: uni.applicationFeeUSD ?? null,
      applicationFeeUSDAcademicYear: uni.applicationFeeUSDAcademicYear ?? null,
      applicationFeeUZS: uni.applicationFeeUZS ?? null,
      applicationFeeUZSAcademicYear: uni.applicationFeeUZSAcademicYear ?? null,
      acceptanceRatePercent: uni.acceptanceRatePercent ?? null,
      worldRankingNote: uni.worldRankingNote ?? null,
      languageOfInstruction: uni.languageOfInstruction,
      scholarshipsText: uni.scholarshipsText ?? null,
      financialAidAvailable: uni.financialAidAvailable,
      academicYear: uni.academicYear ?? null,
      fieldGroupsMeta: JSON.stringify(uni.fieldGroupsMeta ?? {}),
      sourceUrl: uni.sourceUrl,
      lastVerifiedAt: new Date(uni.lastVerifiedAt),
      dataStatus: uni.dataStatus,
    };

    const reqCreate = {
      minIELTS: uni.requirement.minIELTS ?? null,
      minTOEFL: uni.requirement.minTOEFL ?? null,
      minDuolingo: uni.requirement.minDuolingo ?? null,
      minSAT: uni.requirement.minSAT ?? null,
      minACT: uni.requirement.minACT ?? null,
      minDTM: uni.requirement.minDTM ?? null,
      minGPA: uni.requirement.minGPA ?? null,
      minCEFR: uni.requirement.minCEFR ?? null,
      otherExams: uni.requirement.otherExams ?? null,
      requiredDocuments: JSON.stringify(uni.requirement.requiredDocuments ?? []),
      academicYear: uni.requirement.academicYear ?? null,
      sourceUrl: uni.requirement.sourceUrl ?? null,
      evidenceNote: uni.requirement.evidenceNote ?? null,
    };

    const usedSlugs = new Set<string>();
    const programsCreate = uni.programs.map((p, idx) => {
      let candidate = p.slug?.trim() || slugifyProgramName(p.name, idx);
      while (usedSlugs.has(candidate)) {
        candidate = `${candidate}-${idx + 1}`;
      }
      usedSlugs.add(candidate);
      return {
        slug: candidate,
        name: p.name,
        majorCategory: p.majorCategory,
        department: p.department ?? null,
        degreeLevel: 'BACHELOR',
        durationYears: p.durationYears,
        languageOfInstruction: p.languageOfInstruction ?? null,
        tuitionPerYearUSD: p.tuitionPerYearUSD ?? null,
        programTuitionNote: p.programTuitionNote ?? null,
        academicYear: p.academicYear ?? null,
        curriculumHighlights: p.curriculumHighlights ?? null,
        careerOutcomes: p.careerOutcomes ?? null,
        programSpecificRequirements: p.programSpecificRequirements ?? null,
        extraRequirements: p.programSpecificRequirements ?? null,
        intakes: p.intakes ?? null,
        coopInternshipInfo: p.coopInternshipInfo ?? null,
        programUrl: p.programUrl ?? null,
        subjectRankNote: p.subjectRankNote ?? null,
        isStrongIn: p.isStrongIn,
      };
    });

    const scoreRulesCreate = uni.scoreRules.map((r) => ({
      criterion: r.criterion,
      minValue: r.minValue ?? null,
      recommendedValue: r.recommendedValue ?? null,
      weightingFormula: r.weightingFormula ?? null,
      formulaCode: r.formulaCode ?? null,
      sourceUrl: r.sourceUrl,
      academicYear: r.academicYear ?? null,
      evidenceNote: r.evidenceNote ?? null,
    }));

    const deadlinesCreate = uni.deadlines.map((d) => ({
      roundName: d.roundName,
      intake: d.intake ?? null,
      academicYear: d.academicYear ?? null,
      opensAt: d.opensAt ? new Date(d.opensAt) : null,
      closesAt: new Date(d.closesAt),
      decisionDate: d.decisionDate ? new Date(d.decisionDate) : null,
      notes: d.notes ?? null,
      sourceUrl: d.sourceUrl ?? null,
    }));

    const campusLifeCreate = uni.campusLife
      ? {
          housingAvailable: uni.campusLife.housingAvailable ?? null,
          housingCostNote: uni.campusLife.housingCostNote ?? null,
          housingAcademicYear: uni.campusLife.housingAcademicYear ?? null,
          housingUrl: uni.campusLife.housingUrl ?? null,
          diningNote: uni.campusLife.diningNote ?? null,
          clubsCount: uni.campusLife.clubsCount ?? null,
          sportsFacilities: uni.campusLife.sportsFacilities ?? null,
          cityClimateSummary: uni.campusLife.cityClimateSummary ?? null,
          safetySupportServices: uni.campusLife.safetySupportServices ?? null,
          uzbekCommunityNote: uni.campusLife.uzbekCommunityNote ?? null,
          uzbekCommunityUrl: uni.campusLife.uzbekCommunityUrl ?? null,
          monthlyLivingCostNote: uni.campusLife.monthlyLivingCostNote ?? null,
          monthlyLivingAcademicYear: uni.campusLife.monthlyLivingAcademicYear ?? null,
          sourceUrl: uni.campusLife.sourceUrl ?? null,
          retrievedAt: uni.campusLife.retrievedAt
            ? new Date(uni.campusLife.retrievedAt)
            : null,
        }
      : undefined;

    const locationCreate = uni.location
      ? {
          address: uni.location.address ?? null,
          city: uni.location.city ?? uni.city,
          country: uni.location.country ?? uni.country,
          latitude: uni.location.latitude ?? null,
          longitude: uni.location.longitude ?? null,
          nearestAirport: uni.location.nearestAirport ?? null,
          gettingThereNotes: uni.location.gettingThereNotes ?? null,
          campusType: uni.location.campusType ?? null,
          sourceUrl: uni.location.sourceUrl ?? null,
          retrievedAt: uni.location.retrievedAt
            ? new Date(uni.location.retrievedAt)
            : null,
        }
      : undefined;

    const mediaCreate = uni.media
      .filter((m) => Boolean(m.licenseName && m.licenseUrl && m.authorCredit))
      .map((m) => ({
        kind: m.kind,
        storagePath: m.storagePath ?? null,
        cardPath: m.cardPath ?? null,
        thumbPath: m.thumbPath ?? null,
        embedUrl: m.embedUrl ?? null,
        altTextUz: m.altTextUz,
        altTextRu: m.altTextRu,
        altTextEn: m.altTextEn,
        caption: m.caption ?? null,
        sourceUrl: m.sourceUrl,
        licenseName: m.licenseName,
        licenseUrl: m.licenseUrl,
        authorCredit: m.authorCredit,
        retrievedAt: new Date(m.retrievedAt),
        approved: m.approved,
        status: m.approved ? 'APPROVED' : 'PENDING',
      }));

    const promptsCreate = uni.essayPrompts.map((p) => ({
      title: p.title,
      promptText: p.promptText,
      wordLimit: p.wordLimit ?? null,
      academicYear: p.academicYear ?? null,
      required: p.required,
      sourceUrl: p.sourceUrl,
      retrievedAt: p.retrievedAt ? new Date(p.retrievedAt) : new Date(),
    }));

    const samplesCreate = uni.essaySamples.map((s) => ({
      title: s.title,
      sourceUrl: s.sourceUrl,
      summaryUz: s.summaryUz,
      summaryRu: s.summaryRu,
      summaryEn: s.summaryEn,
      commentaryNote: s.commentaryNote ?? null,
      retrievedAt: s.retrievedAt ? new Date(s.retrievedAt) : new Date(),
    }));

    const scholarshipsCreate = uni.scholarships.map((award) => ({
      ...award,
      criteria: JSON.stringify(award.criteria),
      deadline: award.deadline ? new Date(award.deadline) : null,
      lastVerifiedAt: new Date(award.lastVerifiedAt),
    }));

    if (existing) {
      await prisma.program.deleteMany({ where: { universityId: existing.id } });
      await prisma.deadline.deleteMany({ where: { universityId: existing.id } });
      await prisma.admissionStep.deleteMany({ where: { universityId: existing.id } });
      await prisma.requirement.deleteMany({ where: { universityId: existing.id } });
      await prisma.scoreRule.deleteMany({ where: { universityId: existing.id } });
      await prisma.campusLife.deleteMany({ where: { universityId: existing.id } });
      await prisma.location.deleteMany({ where: { universityId: existing.id } });
      await prisma.universityMedia.deleteMany({ where: { universityId: existing.id } });
      await prisma.essayPrompt.deleteMany({ where: { universityId: existing.id } });
      await prisma.essaySampleLink.deleteMany({ where: { universityId: existing.id } });
      await prisma.scholarship.deleteMany({ where: { universityId: existing.id } });

      await prisma.university.update({
        where: { id: existing.id },
        data: {
          ...baseData,
          requirement: { create: reqCreate },
          programs: { create: programsCreate },
          scoreRules: { create: scoreRulesCreate },
          deadlines: { create: deadlinesCreate },
          admissionSteps: { create: uni.admissionSteps },
          scholarships: { create: scholarshipsCreate },
          ...(campusLifeCreate ? { campusLife: { create: campusLifeCreate } } : {}),
          ...(locationCreate ? { location: { create: locationCreate } } : {}),
          ...(mediaCreate.length > 0 ? { media: { create: mediaCreate } } : {}),
          ...(promptsCreate.length > 0 ? { essayPrompts: { create: promptsCreate } } : {}),
          ...(samplesCreate.length > 0 ? { essaySamples: { create: samplesCreate } } : {}),
        },
      });
    } else {
      await prisma.university.create({
        data: {
          ...baseData,
          requirement: { create: reqCreate },
          programs: { create: programsCreate },
          scoreRules: { create: scoreRulesCreate },
          deadlines: { create: deadlinesCreate },
          admissionSteps: { create: uni.admissionSteps },
          scholarships: { create: scholarshipsCreate },
          ...(campusLifeCreate ? { campusLife: { create: campusLifeCreate } } : {}),
          ...(locationCreate ? { location: { create: locationCreate } } : {}),
          ...(mediaCreate.length > 0 ? { media: { create: mediaCreate } } : {}),
          ...(promptsCreate.length > 0 ? { essayPrompts: { create: promptsCreate } } : {}),
          ...(samplesCreate.length > 0 ? { essaySamples: { create: samplesCreate } } : {}),
        },
      });
    }
  }

  console.log(`Catalog initialization complete for ${universities.length} university records.`);
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
