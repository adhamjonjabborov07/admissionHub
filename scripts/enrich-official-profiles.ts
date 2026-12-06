import fs from 'node:fs';
import path from 'node:path';
import type { UniversityJson } from '../lib/university-data-schema';

const DATA_DIR = path.join(process.cwd(), 'data', 'universities');
const NOW = new Date().toISOString();

interface EnrichmentPatch {
  foundedYear?: number;
  officialInfo?: Partial<NonNullable<UniversityJson['officialInfo']>>;
  campusLife?: Partial<NonNullable<UniversityJson['campusLife']>>;
  location?: Partial<NonNullable<UniversityJson['location']>>;
  essayPrompts?: NonNullable<UniversityJson['essayPrompts']>;
  essaySamples?: NonNullable<UniversityJson['essaySamples']>;
  programEnhancements?: Record<
    string,
    {
      curriculumHighlights?: string;
      intakes?: string;
      programSpecificRequirements?: string;
      coopInternshipInfo?: string;
    }
  >;
}

const PATCHES: Record<string, EnrichmentPatch> = {
  mit: {
    foundedYear: 1861,
    officialInfo: {
      accreditation: 'New England Commission of Higher Education (NECHE)',
      admissionsEmail: 'admissions@mit.edu',
      housingUrl: 'https://housing.mit.edu/',
      internationalOfficeUrl: 'https://mitadmissions.org/apply/international/',
      visaInfoUrl: 'https://iso.mit.edu/',
      contactAddress: '77 Massachusetts Ave, Cambridge, MA 02139, USA',
    },
    campusLife: {
      housingAvailable: true,
      housingAcademicYear: '2025/2026',
      housingUrl: 'https://housing.mit.edu/',
      safetySupportServices:
        'International Students Office (ISO) provides visa, orientation, and peer support.',
      cityClimateSummary:
        'Temperate continental climate with cold snowy winters (-5 to 3C) and warm summers (20 to 29C).',
    },
    location: {
      campusType: 'URBAN',
      nearestAirport: 'Boston Logan International Airport (BOS)',
      gettingThereNotes: 'MBTA Red Line (Kendall/MIT station) connects directly to campus.',
    },
    essayPrompts: [
      {
        title: 'MIT Short Essays & Responses',
        promptText:
          'Describe the world you come from and how that world shaped your dreams and aspirations; plus short responses on collaboration, daily joy, and challenge navigation.',
        wordLimit: 200,
        academicYear: '2025/2026',
        required: true,
        sourceUrl: 'https://mitadmissions.org/apply/firstyear/essays-activities/',
        retrievedAt: NOW,
      },
    ],
    programEnhancements: {
      'Computer Science and Engineering': {
        curriculumHighlights:
          'Foundations in algorithms, software construction, computer systems, AI, and hands-on lab subjects.',
        intakes: 'Fall',
        coopInternshipInfo: 'UROP undergraduate research and industry summer internships supported.',
      },
    },
  },
  'stanford-university': {
    foundedYear: 1885,
    officialInfo: {
      accreditation: 'WASC Senior College and University Commission',
      internationalOfficeUrl: 'https://admission.stanford.edu/apply/international/',
      housingUrl: 'https://rde.stanford.edu/studenthousing',
      contactAddress: '450 Jane Stanford Way, Stanford, CA 94305, USA',
    },
    campusLife: {
      housingAvailable: true,
      housingAcademicYear: '2025/2026',
      housingUrl: 'https://rde.stanford.edu/studenthousing',
      cityClimateSummary:
        'Mediterranean climate with mild winters (6 to 15C) and dry warm summers (18 to 27C).',
    },
    location: {
      campusType: 'SUBURBAN',
      nearestAirport: 'San Jose Mineta (SJC) / San Francisco International (SFO)',
    },
    essayPrompts: [
      {
        title: 'Stanford Intellectual Engagement Essay',
        promptText:
          'Reflect on an idea or experience that makes you genuinely excited about learning (100-250 words).',
        wordLimit: 250,
        academicYear: '2025/2026',
        required: true,
        sourceUrl: 'https://admission.stanford.edu/apply/first-year/essays.html',
        retrievedAt: NOW,
      },
      {
        title: 'Stanford Roommate Note',
        promptText:
          'Virtually all of Stanford undergraduates live on campus. Write a note to your future roommate that reveals something about you (100-250 words).',
        wordLimit: 250,
        academicYear: '2025/2026',
        required: true,
        sourceUrl: 'https://admission.stanford.edu/apply/first-year/essays.html',
        retrievedAt: NOW,
      },
    ],
  },
  'harvard-university': {
    foundedYear: 1636,
    officialInfo: {
      accreditation: 'New England Commission of Higher Education (NECHE)',
      internationalOfficeUrl: 'https://college.harvard.edu/admissions/apply/international-applicants',
      contactAddress: '86 Brattle Street, Cambridge, MA 02138, USA',
    },
    campusLife: {
      housingAvailable: true,
      housingAcademicYear: '2025/2026',
      safetySupportServices:
        'First-year Yard dormitories with Resident Deans and Harvard International Office support.',
      cityClimateSummary:
        'Four distinct seasons; cold winters (-5 to 3C) and warm humid summers (20 to 29C).',
    },
    location: {
      campusType: 'URBAN',
      nearestAirport: 'Boston Logan International Airport (BOS)',
    },
    essayPrompts: [
      {
        title: 'Harvard 5 Short Answer Questions',
        promptText:
          'Five 150-word responses covering life experience contribution, navigating disagreement, key activity/job/family role, future academic focus, and outlook.',
        wordLimit: 150,
        academicYear: '2025/2026',
        required: true,
        sourceUrl: 'https://college.harvard.edu/admissions/apply/application-process',
        retrievedAt: NOW,
      },
    ],
  },
  'johns-hopkins-university': {
    foundedYear: 1876,
    officialInfo: {
      accreditation: 'Middle States Commission on Higher Education',
      internationalOfficeUrl: 'https://apply.jhu.edu/apply/international-applicants/',
      contactAddress: '3400 N. Charles Street, Baltimore, MD 21218, USA',
    },
    campusLife: {
      housingAvailable: true,
      housingAcademicYear: '2025/2026',
      cityClimateSummary: 'Humid subtropical four-season climate (-2 to 6C winters, 24 to 31C summers).',
    },
    location: {
      campusType: 'URBAN',
      nearestAirport: 'Baltimore/Washington International Thurgood Marshall Airport (BWI)',
    },
    essayPrompts: [
      {
        title: 'JHU Engaging Across Differences Supplement',
        promptText:
          'Drawing on your own experiences, what have you learned about engaging across differences and how has it shaped how you collaborate and build community?',
        wordLimit: 350,
        academicYear: '2025/2026',
        required: true,
        sourceUrl: 'https://apply.jhu.edu/application-requirements/',
        retrievedAt: NOW,
      },
    ],
    essaySamples: [
      {
        title: 'Johns Hopkins Official "Essays That Worked" Archive',
        sourceUrl: 'https://apply.jhu.edu/application-requirements/essays-that-worked/',
        summaryUz:
          "Johns Hopkins qabul komissiyasi tomonidan e'lon qilingan qabul qilingan abituriyentlarning haqiqiy essay namunalari va qabul maslahatchilarining tahliliy izohlari.",
        summaryRu:
          'Официальная подборка реальных эссе зачисленных абитуриентов с комментариями приёмной комиссии Johns Hopkins.',
        summaryEn:
          'Official JHU Admissions collection of admitted student essays paired with admissions committee commentary.',
        commentaryNote: 'Highlights reflection process, authentic voice, and intellectual curiosity.',
        retrievedAt: NOW,
      },
    ],
  },
  'uc-berkeley': {
    foundedYear: 1868,
    officialInfo: {
      accreditation: 'WASC Senior College and University Commission',
      internationalOfficeUrl: 'https://internationaloffice.berkeley.edu/',
      contactAddress: 'University of California, Berkeley, CA 94720, USA',
    },
    campusLife: {
      housingAvailable: true,
      housingAcademicYear: '2025/2026',
      cityClimateSummary: 'Mild coastal Mediterranean climate (8 to 15C winter, 15 to 23C summer).',
    },
    location: {
      campusType: 'URBAN',
      nearestAirport: 'Oakland (OAK) / San Francisco International (SFO)',
    },
    essayPrompts: [
      {
        title: 'University of California Personal Insight Questions (Choose 4 of 8)',
        promptText:
          'Select 4 out of 8 official UC freshman prompts covering leadership, creativity, greatest talent, educational opportunity/barrier, challenge, academic passion, community service, and personal distinction.',
        wordLimit: 350,
        academicYear: '2025/2026',
        required: true,
        sourceUrl:
          'https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-freshman/personal-insight-questions.html',
        retrievedAt: NOW,
      },
    ],
  },
  ucla: {
    foundedYear: 1919,
    officialInfo: {
      contactAddress: 'Los Angeles, CA 90095, USA',
    },
    essayPrompts: [
      {
        title: 'UC Personal Insight Questions (Choose 4 of 8)',
        promptText:
          'Answer 4 out of 8 UC freshman prompts (max 350 words each) covering leadership, creativity, skill, academic inspiration, and community impact.',
        wordLimit: 350,
        academicYear: '2025/2026',
        required: true,
        sourceUrl:
          'https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-freshman/personal-insight-questions.html',
        retrievedAt: NOW,
      },
    ],
  },
  'uc-san-diego': {
    foundedYear: 1960,
    officialInfo: {
      contactAddress: '9500 Gilman Dr, La Jolla, CA 92093, USA',
    },
    essayPrompts: [
      {
        title: 'UC Personal Insight Questions (Choose 4 of 8)',
        promptText:
          'Answer 4 out of 8 UC freshman prompts (max 350 words each) highlighting your academic interests and personal growth.',
        wordLimit: 350,
        academicYear: '2025/2026',
        required: true,
        sourceUrl:
          'https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-freshman/personal-insight-questions.html',
        retrievedAt: NOW,
      },
    ],
  },
  'university-of-oxford': {
    foundedYear: 1096,
    officialInfo: {
      contactAddress: 'University Offices, Wellington Square, Oxford OX1 2JD, UK',
    },
    campusLife: {
      housingAvailable: true,
      housingAcademicYear: '2025/2026',
      safetySupportServices:
        'College-based pastoral care, accommodation, and Oxford International Student Advice.',
      cityClimateSummary: 'Temperate maritime climate with mild winters (2 to 8C) and cool summers (14 to 22C).',
    },
    location: {
      campusType: 'URBAN',
      nearestAirport: 'London Heathrow (LHR) / Gatwick (LGW)',
    },
    essayPrompts: [
      {
        title: 'UCAS Personal Statement (Structured)',
        promptText:
          'Academic motivation for the chosen course, super-curricular preparation beyond the school syllabus, and relevant independent work.',
        academicYear: '2025/2026',
        required: true,
        sourceUrl: 'https://www.ox.ac.uk/admissions/undergraduate/applying-to-oxford/guide/personal-statement',
        retrievedAt: NOW,
      },
    ],
  },
  'university-of-cambridge': {
    foundedYear: 1209,
    officialInfo: {
      contactAddress: 'The Old Schools, Trinity Lane, Cambridge CB2 1TN, UK',
    },
    campusLife: {
      housingAvailable: true,
      housingAcademicYear: '2025/2026',
      safetySupportServices: 'College-allocated accommodation and Cambridge International Student Office.',
      cityClimateSummary: 'Temperate maritime climate (2 to 8C winter, 14 to 23C summer).',
    },
    location: {
      campusType: 'URBAN',
      nearestAirport: 'London Stansted (STN) / London Heathrow (LHR)',
    },
    essayPrompts: [
      {
        title: 'UCAS Statement + My Cambridge Application Short Note',
        promptText:
          'Core UCAS academic personal statement plus optional Cambridge-specific short statement on course fit.',
        academicYear: '2025/2026',
        required: true,
        sourceUrl: 'https://www.undergraduate.study.cam.ac.uk/applying/after-ucas-application',
        retrievedAt: NOW,
      },
    ],
  },
  'eth-zurich': {
    foundedYear: 1855,
    officialInfo: {
      housingUrl:
        'https://ethz.ch/en/the-eth-zurich/working-teaching-and-research/welcome-center/services-and-downloads/housing.html',
      contactAddress: 'Rämistrasse 101, 8092 Zürich, Switzerland',
    },
    campusLife: {
      housingAvailable: true,
      housingUrl:
        'https://ethz.ch/en/the-eth-zurich/working-teaching-and-research/welcome-center/services-and-downloads/housing.html',
      cityClimateSummary: 'Central European continental-alpine climate (-1 to 5C winter, 15 to 25C summer).',
    },
    location: {
      campusType: 'URBAN',
      nearestAirport: 'Zurich Airport (ZRH)',
    },
  },
  nus: {
    foundedYear: 1905,
    officialInfo: {
      contactAddress: '21 Lower Kent Ridge Rd, Singapore 119077',
    },
    campusLife: {
      housingAvailable: true,
      cityClimateSummary: 'Tropical equatorial climate warm year-round (25 to 32C).',
    },
    location: {
      campusType: 'URBAN',
      nearestAirport: 'Singapore Changi Airport (SIN)',
    },
  },
  kaist: {
    foundedYear: 1971,
    officialInfo: {
      admissionsEmail: 'creative.adm@kaist.ac.kr',
      contactAddress: '291 Daehak-ro, Yuseong-gu, Daejeon 34141, South Korea',
    },
    campusLife: {
      housingAvailable: true,
      safetySupportServices: 'International Scholar and Student Services (ISSS) and on-campus dormitories.',
      cityClimateSummary: 'Four seasons; dry cold winters (-4 to 5C) and warm monsoon summers (21 to 30C).',
    },
    location: {
      campusType: 'SUBURBAN',
      nearestAirport: 'Incheon International Airport (ICN) via KTX / express bus',
    },
  },
  'bilkent-university': {
    foundedYear: 1984,
    officialInfo: {
      admissionsEmail: 'tanitim@bilkent.edu.tr',
      housingUrl: 'http://yurtlar.bilkent.edu.tr/en/',
      contactAddress: 'Bilkent University, 06800 Çankaya, Ankara, Turkey',
    },
    campusLife: {
      housingAvailable: true,
      housingUrl: 'http://yurtlar.bilkent.edu.tr/en/',
      cityClimateSummary: 'Semi-arid Anatolian highland climate (-3 to 4C winter, 18 to 31C dry summer).',
    },
    location: {
      campusType: 'SUBURBAN',
      nearestAirport: 'Ankara Esenboğa Airport (ESB)',
    },
  },
  'nazarbayev-university': {
    foundedYear: 2010,
    officialInfo: {
      admissionsEmail: 'undergraduate_admissions@nu.edu.kz',
      contactAddress: '53 Kabanbay Batyr Ave, Astana 010000, Kazakhstan',
    },
    campusLife: {
      housingAvailable: true,
      cityClimateSummary:
        'Continental steppe climate with cold winters (-18 to -8C) and warm summers (18 to 28C).',
    },
    location: {
      campusType: 'URBAN',
      nearestAirport: 'Nursultan Nazarbayev International Airport (NQZ)',
    },
  },
  'khalifa-university': {
    foundedYear: 2007,
    officialInfo: {
      admissionsEmail: 'ugadmissions@ku.ac.ae',
      contactAddress: 'Shakhbout Bin Sultan St, Hadbat Al Zafranah, Abu Dhabi, UAE',
    },
    campusLife: {
      housingAvailable: true,
      safetySupportServices:
        'International Student Support Office (ISSO) coordinates visas and residence halls.',
      cityClimateSummary: 'Arid desert climate mild in winter (15 to 25C) and very hot in summer (30 to 43C).',
    },
    location: {
      campusType: 'URBAN',
      nearestAirport: 'Zayed International Airport (AUH)',
    },
  },
  'westminster-tashkent': {
    foundedYear: 2002,
    officialInfo: {
      admissionsEmail: 'admission@wiut.uz',
      admissionsPhone: '+998 71 238 74 60',
      contactAddress: '12 Istiqbol Street, Tashkent 100047, Uzbekistan',
    },
    campusLife: {
      housingAvailable: true,
      safetySupportServices:
        'Student residence halls priority for students coming from regions outside Tashkent.',
      cityClimateSummary: 'Continental climate with cool winters (-2 to 8C) and hot sunny summers (22 to 36C).',
    },
    location: {
      campusType: 'URBAN',
      nearestAirport: 'Tashkent International Airport (TAS)',
    },
  },
  'inha-tashkent': {
    foundedYear: 2014,
    officialInfo: {
      admissionsEmail: 'admissions@inha.uz',
      admissionsPhone: '+998 71 289 99 94',
      contactAddress: '9 Ziyolilar Street, Mirzo Ulugbek District, Tashkent 100170, Uzbekistan',
    },
    campusLife: {
      housingAvailable: true,
      cityClimateSummary: 'Continental climate (-2 to 8C winter, 22 to 36C summer).',
    },
    location: {
      campusType: 'URBAN',
      nearestAirport: 'Tashkent International Airport (TAS)',
    },
  },
  'webster-tashkent': {
    foundedYear: 2019,
    officialInfo: {
      admissionsEmail: 'uzadmissions@webster.edu',
      admissionsPhone: '+998 55 503 00 66',
      contactAddress: '13 Navoi Avenue, Tashkent 100011, Uzbekistan',
    },
    campusLife: {
      housingAvailable: true,
      cityClimateSummary: 'Continental climate (-2 to 8C winter, 22 to 36C summer).',
    },
    location: {
      campusType: 'URBAN',
      nearestAirport: 'Tashkent International Airport (TAS)',
    },
  },
};

function enrichAllFiles() {
  const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.json'));
  let updatedCount = 0;

  for (const file of files) {
    const filePath = path.join(DATA_DIR, file);
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as UniversityJson & {
      foundedYear?: number | null;
    };
    const patch = PATCHES[raw.slug];

    const baseOfficial: NonNullable<UniversityJson['officialInfo']> = {
      ...(raw.officialInfo ?? {}),
      sourceUrl: raw.officialInfo?.sourceUrl ?? raw.sourceUrl,
      retrievedAt: raw.officialInfo?.retrievedAt ?? NOW,
    };

    if (patch?.foundedYear) {
      raw.foundedYear = patch.foundedYear;
    }

    if (patch?.officialInfo) {
      Object.assign(baseOfficial, patch.officialInfo);
    }
    raw.officialInfo = baseOfficial;

    if (patch?.campusLife) {
      raw.campusLife = {
        ...(raw.campusLife ?? {}),
        ...patch.campusLife,
        sourceUrl: raw.campusLife?.sourceUrl ?? raw.sourceUrl,
        retrievedAt: raw.campusLife?.retrievedAt ?? NOW,
      };
    }

    if (patch?.location) {
      raw.location = {
        ...(raw.location ?? { city: raw.city, country: raw.country }),
        ...patch.location,
        city: raw.location?.city ?? raw.city,
        country: raw.location?.country ?? raw.country,
        sourceUrl: raw.location?.sourceUrl ?? raw.sourceUrl,
        retrievedAt: raw.location?.retrievedAt ?? NOW,
      };
    }

    if (patch?.essayPrompts) {
      raw.essayPrompts = patch.essayPrompts;
    }

    if (patch?.essaySamples) {
      raw.essaySamples = patch.essaySamples;
    }

    if (patch?.programEnhancements && Array.isArray(raw.programs)) {
      raw.programs = raw.programs.map((p) => {
        const enh = patch.programEnhancements?.[p.name];
        return enh ? { ...p, ...enh } : p;
      });
    }

    fs.writeFileSync(filePath, JSON.stringify(raw, null, 2) + '\n', 'utf-8');
    updatedCount++;
  }

  console.log(`Enriched ${updatedCount} university files with officialInfo + curated campus/essay prompts.`);
}

enrichAllFiles();
