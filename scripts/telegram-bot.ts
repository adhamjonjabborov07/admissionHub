import { setTimeout as sleep } from 'node:timers/promises';
import { SUMMER_SEASON, summerPrograms } from '../lib/summer-programs';
import type { UniversitySummary } from '../lib/types';

type SearchResult = Pick<UniversitySummary, 'slug' | 'nameUz' | 'city' | 'country' | 'rankingYear' | 'rankPosition'>;
type Button = { text: string; url: string };
type Update = {
  update_id: number;
  message?: { chat: { id: number; type: string }; text?: string };
};
type ApiResponse<T> = { ok: true; result: T } | { ok: false; error_code: number; parameters?: { retry_after?: number } };

const commands = [
  { command: 'start', description: 'UniPath menyusi' },
  { command: 'universitet', description: 'Universitet nomi bilan qidirish' },
  { command: 'yozgi', description: 'Maktab o‘quvchilari uchun yozgi dasturlar' },
  { command: 'kalkulyator', description: 'Qabulga taxminiy moslikni hisoblash' },
];

class TelegramError extends Error {
  constructor(method: string, readonly code: number, readonly retryAfter?: number) {
    super(`Telegram ${method} failed (HTTP ${code}).`);
  }
}

async function runBot(token: string, site: URL) {
  const controller = new AbortController();
  process.once('SIGINT', () => controller.abort());
  process.once('SIGTERM', () => controller.abort());

  const link = (text: string, path: string): Button => ({ text, url: new URL(path, site).href });

  async function telegram<T>(method: string, body: unknown): Promise<T> {
    const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(40_000)]),
    });
    const payload: ApiResponse<T> = await response.json();
    if (!payload.ok) throw new TelegramError(method, payload.error_code, payload.parameters?.retry_after);
    return payload.result;
  }

  async function send(chatId: number, text: string, buttons: Button[] = []) {
    await telegram('sendMessage', {
      chat_id: chatId,
      text,
      link_preview_options: { is_disabled: true },
      reply_markup: buttons.length ? { inline_keyboard: buttons.map((button) => [button]) } : undefined,
    });
  }

  async function search(chatId: number, query: string) {
    const url = new URL('/api/universities', site);
    url.search = new URLSearchParams({ search: query, sort: 'rank', limit: '5' }).toString();
    const openCatalog = link('Qidiruvni saytda ochish', `/universities?search=${encodeURIComponent(query)}`);
    let items: SearchResult[];
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(8_000) });
      if (!response.ok) throw new Error('Search failed');
      ({ items } = await response.json());
      if (!Array.isArray(items)) throw new Error('Unexpected search response');
    } catch {
      await send(chatId, 'Qidiruv hozircha ishlamayapti. Saytdan qidirishingiz mumkin.', [openCatalog]);
      return;
    }

    if (!items.length) {
      await send(chatId, 'Universitet topilmadi. Qisqaroq nom kiriting, masalan: MIT yoki Oxford.', [openCatalog]);
      return;
    }
    const rows = items.map((item, index) => {
      const rank = item.rankPosition && item.rankingYear ? ` · QS ${item.rankingYear} #${item.rankPosition}` : '';
      return `${index + 1}. ${item.nameUz}\n${item.city}, ${item.country}${rank}`;
    });
    await send(chatId, rows.join('\n\n'), [
      ...items.map((item, index) => link(`${index + 1}. ${item.nameUz.slice(0, 55)}`, `/universities/${encodeURIComponent(item.slug)}`)),
      openCatalog,
    ]);
  }

  async function handleUpdate(update: Update) {
    const message = update.message;
    if (!message?.text || message.chat.type !== 'private') return;
    const chatId = message.chat.id;
    const text = message.text.trim().slice(0, 120);
    const [rawCommand, ...args] = text.split(/\s+/);
    const command = rawCommand.toLowerCase().split('@')[0];
    switch (command) {
      case '/start':
      case '/help':
        await send(chatId, 'Salom! Universitet nomini yozing, masalan: Oxford. /yozgi yozgi dasturlarni, /kalkulyator esa moslik kalkulyatorini ochadi.', [
          link('Universitetlar', '/universities'),
          link('Yozgi dasturlar', '/summer-programs'),
          link('Moslik kalkulyatori', '/calculator'),
        ]);
        return;
      case '/yozgi': {
        const programs = summerPrograms.filter((program) => program.international);
        await send(chatId, `Maktab o‘quvchilari uchun ${SUMMER_SEASON}-yilgi yozgi dasturlar:\n\n${programs.map((program) => program.name).join('\n')}`, [
          link('Talablar, muddatlar va narxlar', '/summer-programs'),
        ]);
        return;
      }
      case '/kalkulyator':
        await send(chatId, 'Baholaringiz va byudjetingiz asosida universitetlarga taxminiy mosligingizni tekshiring.', [
          link('Kalkulyatorni ochish', '/calculator'),
        ]);
        return;
      case '/universitet':
        if (!args.length) {
          await send(chatId, 'Universitet nomini yozing, masalan: /universitet Harvard.');
          return;
        }
        await search(chatId, args.join(' '));
        return;
      default:
        if (!text) return;
        if (command.startsWith('/')) {
          await send(chatId, 'Buyruqlar ro‘yxati uchun /help yozing.');
          return;
        }
        await search(chatId, text);
    }
  }

  await telegram('setMyCommands', { commands, scope: { type: 'all_private_chats' } });
  console.info('UniPath Telegram bot polling started.');

  let offset = 0;
  while (!controller.signal.aborted) {
    try {
      const updates = await telegram<Update[]>('getUpdates', {
        offset,
        timeout: 30,
        allowed_updates: ['message'],
      });
      for (const update of updates) {
        try {
          await handleUpdate(update);
        } catch (error) {
          if (error instanceof TelegramError && error.code === 403) {
            console.warn('Telegram delivery was declined by the recipient.');
          } else {
            throw error;
          }
        }
        offset = update.update_id + 1;
      }
    } catch (error) {
      if (controller.signal.aborted) break;
      if (error instanceof TelegramError && [401, 404, 409].includes(error.code)) throw error;
      const seconds = error instanceof TelegramError ? error.retryAfter ?? 3 : 3;
      console.warn('Telegram request failed. Retrying.');
      await sleep(seconds * 1000, undefined, { signal: controller.signal }).catch(() => {});
    }
  }
}

async function main() {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token || !/^\d+:[A-Za-z0-9_-]+$/.test(token)) throw new Error('Set TELEGRAM_BOT_TOKEN.');
  const site = new URL(process.env.UNIPATH_URL ?? 'http://localhost:3000');
  if (!['https:', 'http:'].includes(site.protocol)) throw new Error('Set UNIPATH_URL to the UniPath website.');
  await runBot(token, site);
}

main().catch((error: unknown) => {
  if (error instanceof TelegramError) console.error(error.message);
  else if (error instanceof Error && error.message.startsWith('Set ')) console.error(error.message);
  else console.error('Unable to start the Telegram bot. Check the environment and network.');
  process.exitCode = 1;
});
