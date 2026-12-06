import { describe, expect, it } from 'vitest';
import {
  adminUniversitySchema,
  profileSchema,
  registerSchema,
} from './validations';

describe('Zod validation schemas', () => {
  it('validates registration input and normalizes email', () => {
    const parsed = registerSchema.parse({
      name: 'Azizbek Karimov',
      email: 'AZIZ@Example.UZ',
      password: 'Password123',
    });
    expect(parsed.email).toBe('aziz@example.uz');
  });

  it('rejects short password on registration', () => {
    const result = registerSchema.safeParse({
      name: 'Aziz',
      email: 'aziz@example.uz',
      password: '123',
    });
    expect(result.success).toBe(false);
  });

  it('rejects invalid GPA scale', () => {
    const result = profileSchema.safeParse({
      gpa: 4.5,
      gpaScale: 7,
    });
    expect(result.success).toBe(false);
  });

  it('requires valid official sourceUrl on admin university payload', () => {
    const result = adminUniversitySchema.safeParse({
      slug: 'test-uni',
      nameUz: 'Test Universiteti',
      nameRu: 'Тест Университет',
      nameEn: 'Test University',
      country: 'Uzbekistan',
      city: 'Tashkent',
      website: 'https://example.edu',
      type: 'PUBLIC',
      descriptionUz: 'Qisqacha rasmiy tavsif bu yerda joylashgan.',
      descriptionRu: 'Краткое официальное описание расположено здесь.',
      descriptionEn: 'Short official description goes right here.',
      languageOfInstruction: 'English',
      sourceUrl: 'not-a-url',
      dataStatus: 'VERIFIED',
    });
    expect(result.success).toBe(false);
  });

  it('rejects MASTER degreeLevel while Bachelor-only mode is active', () => {
    const result = adminUniversitySchema.safeParse({
      slug: 'test-uni',
      nameUz: 'Test Universiteti',
      nameRu: 'Тест Университет',
      nameEn: 'Test University',
      country: 'Uzbekistan',
      city: 'Tashkent',
      website: 'https://example.edu',
      type: 'PUBLIC',
      descriptionUz: 'Qisqacha rasmiy tavsif bu yerda joylashgan.',
      descriptionRu: 'Краткое официальное описание расположено здесь.',
      descriptionEn: 'Short official description goes right here.',
      languageOfInstruction: 'English',
      sourceUrl: 'https://example.edu/admissions',
      dataStatus: 'VERIFIED',
      programs: [{ name: 'Data Science', degreeLevel: 'MASTER', durationYears: 2 }],
    });
    expect(result.success).toBe(false);
  });
});
