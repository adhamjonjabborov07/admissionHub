import { expect, test } from 'vitest';
import { isCampusMediaEvidence, openLicense } from './campus-media-evidence';

test('rejects restricted licenses and verifies the Creative Commons URL', () => {
  expect(openLicense('CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/')?.name).toBe('CC BY-SA 4.0');
  expect(openLicense('CC BY-NC 4.0', 'https://creativecommons.org/licenses/by-nc/4.0/')).toBeNull();
  expect(openLicense('CC BY-ND 4.0', 'https://creativecommons.org/licenses/by/4.0/')).toBeNull();
  expect(openLicense('CC BY-SA 4.0', 'https://creativecommons.org/licenses/by/4.0/')).toBeNull();
  expect(openLicense('Public Domain', 'https://example.org/publicdomain/mark/1.0/')).toBeNull();
});

test('Commons approvals need file provenance, author, and license', () => {
  const photo = { title: 'Building', authorCredit: 'Photographer', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Building.jpg',
    licenseName: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', attributionRequired: true };
  expect(isCampusMediaEvidence(photo)).toBe(true);
  expect(isCampusMediaEvidence({ ...photo, sourceUrl: 'https://commons.wikimedia.org/wiki/Category:Building' })).toBe(false);
  expect(isCampusMediaEvidence({ ...photo, authorCredit: '' })).toBe(false);
  expect(isCampusMediaEvidence({ ...photo, licenseName: 'CC0 1.0', licenseUrl: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en' })).toBe(true);
  expect(isCampusMediaEvidence({ ...photo, licenseName: 'Fair use' })).toBe(false);
});
