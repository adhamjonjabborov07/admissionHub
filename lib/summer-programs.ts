export interface SummerProgram {
  id: string;
  universitySlug: string;
  name: string;
  institution: string;
  country: 'us' | 'uk' | 'hk';
  format: 'campus' | 'online' | 'both';
  international: boolean;
  aid?: 'available' | 'limited';
  deadline?: string;
  opens?: string;
  fee?: { amount: number; currency: 'USD' | 'GBP' | 'HKD'; unit?: 'module' };
  url: string;
  eligibilityUrl?: string;
  deadlineUrl?: string;
}

export const SUMMER_SEASON = 2027;
export const SUMMER_SOURCES_CHECKED = '2026-12-09';

export const summerPrograms: readonly SummerProgram[] = [
  {
    id: 'yale',
    universitySlug: 'yale-university',
    name: 'Yale Young Global Scholars',
    institution: 'Yale University',
    country: 'us',
    format: 'campus',
    international: true,
    aid: 'available',
    deadline: '2027-01-06',
    url: 'https://globalscholars.yale.edu/',
    eligibilityUrl: 'https://globalscholars.yale.edu/eligibility',
    deadlineUrl: 'https://globalscholars.yale.edu/application-deadlines',
  },
  {
    id: 'harvard',
    universitySlug: 'harvard-university',
    name: 'Harvard Pre-College Summer Program',
    institution: 'Harvard University',
    country: 'us',
    format: 'campus',
    international: true,
    fee: { amount: 6250, currency: 'USD' },
    url: 'https://summer.harvard.edu/high-school-programs/pre-college-program/',
    eligibilityUrl: 'https://summer.harvard.edu/high-school/admissions/',
    deadlineUrl: 'https://summer.harvard.edu/high-school/calendars/',
  },
  {
    id: 'imperial',
    universitySlug: 'imperial-college-london',
    name: 'Imperial Global Summer School',
    institution: 'Imperial College London',
    country: 'uk',
    format: 'campus',
    international: true,
    opens: '2027-01',
    url: 'https://www.imperial.ac.uk/lifelong-learning/for-individuals/global-summer-experiences/global-summer-school/',
    eligibilityUrl: 'https://www.imperial.ac.uk/lifelong-learning/for-individuals/global-summer-experiences/global-summer-school/applying/entry-requirements/',
  },
  {
    id: 'columbia',
    universitySlug: 'columbia-university',
    name: 'Columbia Pre-College Summer Programs',
    institution: 'Columbia University',
    country: 'us',
    format: 'both',
    international: true,
    url: 'https://precollege.sps.columbia.edu/programs/summer-programs',
  },
  {
    id: 'brown',
    universitySlug: 'brown-university',
    name: 'Brown Pre-College Programs',
    institution: 'Brown University',
    country: 'us',
    format: 'both',
    international: true,
    deadline: '2027-05-07',
    url: 'https://precollege.brown.edu/apply',
    deadlineUrl: 'https://precollege.brown.edu/apply',
  },
  {
    id: 'hku',
    universitySlug: 'hku',
    name: 'HKU Media Summer School',
    institution: 'The University of Hong Kong',
    country: 'hk',
    format: 'campus',
    international: true,
    deadline: '2027-04-10',
    fee: { amount: 11300, currency: 'HKD', unit: 'module' },
    url: 'https://summerinstitute.hku.hk/programmes/detail/hs-jmscmss-2027',
    deadlineUrl: 'https://summerapplication.hku.hk/application/auth/register',
  },
  {
    id: 'ucla',
    universitySlug: 'ucla',
    name: 'UCLA Summer Sessions',
    institution: 'University of California, Los Angeles',
    country: 'us',
    format: 'both',
    international: true,
    opens: '2027-02-17',
    url: 'https://summer.ucla.edu/registration/',
    eligibilityUrl: 'https://summer.ucla.edu/courses/summer-courses/',
    deadlineUrl: 'https://summer.ucla.edu/calendar/key-academic-dates/',
  },
  {
    id: 'mites',
    universitySlug: 'mit',
    name: 'MITES Summer',
    institution: 'Massachusetts Institute of Technology',
    country: 'us',
    format: 'campus',
    international: false,
    url: 'https://mites.mit.edu/discover-mites/apply-to-mites/',
    eligibilityUrl: 'https://mites.mit.edu/discover-mites/faq-for-prospective-students/faqs-mites-semester-and-mites-summer/',
  },
];
