import { describe, expect, it } from 'vitest';
import {
  computeTextSimilarity,
  detectPiiOrProfanity,
  estimateReadingMinutes,
  sanitizePlainText,
  slugifyProgramName,
} from './moderation';
import { mediaItemJsonSchema } from './university-data-schema';

describe('moderation utilities', () => {
  it('sanitizes HTML tags and normalizes whitespace', () => {
    const clean = sanitizePlainText('  <script>alert(1)</script> Hello   world \r\n\r\n test  ');
    expect(clean).toBe('alert(1) Hello world\n\ntest');
  });

  it('blocks email addresses, phone numbers, and URLs in UGC', () => {
    expect(detectPiiOrProfanity('Contact me at test@example.com please').ok).toBe(false);
    expect(detectPiiOrProfanity('Call +998 90 123 45 67 for details').ok).toBe(false);
    expect(detectPiiOrProfanity('Visit https://spam.example.org now').ok).toBe(false);
    expect(detectPiiOrProfanity('Clear teaching and supportive international office.').ok).toBe(true);
  });

  it('detects near-duplicate essay text via similarity score', () => {
    const essay =
      'Growing up in Samarkand I taught myself algorithms at night and led a school robotics club for younger students.';
    const identical = computeTextSimilarity(essay, essay);
    const different = computeTextSimilarity(
      essay,
      'My fascination with organic chemistry began when analyzing water samples near the Aral Sea.'
    );
    expect(identical).toBe(1);
    expect(different).toBeLessThan(0.35);
  });

  it('estimates reading time at minimum 1 minute', () => {
    expect(estimateReadingMinutes('Short paragraph.')).toBe(1);
    const longEssay = Array.from({ length: 450 }, () => 'word').join(' ');
    expect(estimateReadingMinutes(longEssay)).toBe(3);
  });

  it('creates deterministic clean program slugs', () => {
    expect(slugifyProgramName('Computer Science & Engineering')).toBe(
      'computer-science-engineering'
    );
  });
});

describe('media license validation', () => {
  it('requires attribution and valid Wikimedia/official license', () => {
    const valid = mediaItemJsonSchema.safeParse({
      kind: 'PHOTO',
      storagePath: '/media/universities/mit/campus-1-full.webp',
      altTextUz: 'MIT campus',
      altTextRu: 'MIT campus',
      altTextEn: 'MIT campus',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:MIT.jpg',
      licenseName: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      authorCredit: 'John Doe',
      retrievedAt: new Date().toISOString(),
      approved: true,
    });
    expect(valid.success).toBe(true);

    const missingLicense = mediaItemJsonSchema.safeParse({
      kind: 'PHOTO',
      storagePath: '/media/universities/mit/campus-1-full.webp',
      altTextUz: 'MIT campus',
      altTextRu: 'MIT campus',
      altTextEn: 'MIT campus',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:MIT.jpg',
      licenseName: '',
      licenseUrl: '',
      authorCredit: 'John Doe',
      retrievedAt: new Date().toISOString(),
    });
    expect(missingLicense.success).toBe(false);
  });
});
