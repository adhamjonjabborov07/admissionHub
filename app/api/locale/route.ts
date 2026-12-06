import { NextResponse } from 'next/server';
import { z } from 'zod';
import { LOCALE_COOKIE } from '@/lib/i18n';

const localeBody = z.object({
  locale: z.enum(['uz', 'ru', 'en']),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = localeBody.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid locale' }, { status: 400 });
    }
    const res = NextResponse.json({ ok: true, locale: parsed.data.locale });
    res.cookies.set(LOCALE_COOKIE, parsed.data.locale, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
      sameSite: 'lax',
    });
    return res;
  } catch {
    return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  }
}
