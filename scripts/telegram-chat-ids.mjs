// Escuta o bot do Telegram e mostra o id de cada chat que falar com ele, para preencher
// TELEGRAM_CHAT_IDS. Lê o TELEGRAM_NESTLY_BOT_TOKEN do .env da raiz, que vence uma variável de mesmo
// nome já definida no shell; sem ele no .env, usa a do shell.
//
//   node scripts/telegram-chat-ids.mjs
//
// Depois mande qualquer mensagem para o bot (ou adicione-o a um grupo e escreva lá).
// Ctrl+C para sair.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';

const ROOT_ENV_FILE = join(dirname(fileURLToPath(import.meta.url)), '..', '.env');
const API_URL = 'https://api.telegram.org';
const LONG_POLL_SECONDS = 30;
const RETRY_DELAY_MS = 5000;

function print(line) {
  process.stdout.write(`${line}\n`);
}

function readEnvFile() {
  return existsSync(ROOT_ENV_FILE) ? parseEnv(readFileSync(ROOT_ENV_FILE, 'utf8')) : {};
}

function readBotToken() {
  const token = (
    readEnvFile().TELEGRAM_NESTLY_BOT_TOKEN || process.env.TELEGRAM_NESTLY_BOT_TOKEN
  )?.trim();
  if (!token) {
    print('Defina TELEGRAM_NESTLY_BOT_TOKEN no .env da raiz.');
    process.exit(1);
  }
  return token;
}

// Os erros nunca mostram a URL, que leva o token.
async function callBot(token, method, params = {}) {
  let response;
  try {
    response = await globalThis.fetch(`${API_URL}/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
  } catch {
    throw new Error('Não consegui falar com o Telegram.');
  }
  const answer = await response.json().catch(() => ({}));
  if (!answer.ok) {
    throw new Error(`O Telegram respondeu ${response.status}: ${answer.description ?? '?'}`);
  }
  return answer.result;
}

function chatOf(update) {
  const source =
    update.message ??
    update.edited_message ??
    update.channel_post ??
    update.my_chat_member ??
    update.chat_member;
  return source?.chat ?? null;
}

function describeChat(chat) {
  const name =
    chat.title || [chat.first_name, chat.last_name].filter(Boolean).join(' ') || chat.username;
  return `${chat.id}  (${chat.type}${name ? `: ${name}` : ''})`;
}

async function listen(token) {
  const seenChats = new Set();
  let offset = 0;
  for (;;) {
    try {
      const updates = await callBot(token, 'getUpdates', {
        offset,
        timeout: LONG_POLL_SECONDS,
        allowed_updates: ['message', 'edited_message', 'channel_post', 'my_chat_member'],
      });
      for (const update of updates) {
        offset = update.update_id + 1;
        const chat = chatOf(update);
        if (chat && !seenChats.has(chat.id)) {
          seenChats.add(chat.id);
          print(`Chat: ${describeChat(chat)}`);
        }
      }
    } catch (error) {
      print(`${error.message} Tentando de novo em ${RETRY_DELAY_MS / 1000}s…`);
      await new Promise((resolve) => globalThis.setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
}

const token = readBotToken();
try {
  const bot = await callBot(token, 'getMe');
  print(`Ouvindo @${bot.username}. Mande uma mensagem para o bot; Ctrl+C para sair.`);
} catch (error) {
  print(error.message);
  process.exit(1);
}
await listen(token);
