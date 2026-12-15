// Requires a signed-in Antigravity CLI. Reference images by project-relative path.
import { spawnSync } from 'node:child_process';
import { constants, copyFileSync, mkdirSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

function fail(message) {
  console.error(message);
  process.exit(1);
}

const [stem, brief, extra] = process.argv.slice(2);
if (!/^[a-z0-9][a-z0-9_-]*$/.test(stem ?? '') || !brief?.trim() || extra !== undefined) {
  fail('Usage: node tools/illustrate.mjs ridge "Paint a twilight ridge in the style of assets/art/horizon.jpg"');
}

const root = fileURLToPath(new URL('../', import.meta.url));
const art = join(root, 'assets/art');
mkdirSync(art, { recursive: true });
if (realpathSync(art) !== art) fail('Expected assets/art inside the project.');
if (readdirSync(art).some(name => name.toLowerCase().startsWith(stem + '.'))) {
  fail('This name already exists in assets/art. Choose a new name.');
}

const env = { ...process.env };
for (const key of Object.keys(env)) {
  if (/API_?KEY|^GOOGLE_(APPLICATION_CREDENTIALS|GENAI_USE_VERTEXAI)$/i.test(key)) delete env[key];
}
const result = spawnSync('agy', [
  '--settings', JSON.stringify({ useG1Credits: false, modelProvider: '' }),
  '--model', 'gemini-4-neon-low', '--output-format', 'stream-json', '--print-timeout', '240s',
  '-p', `Invoke the built-in image-generator subagent (Nano Banana 3) for exactly one image.
Use only included subscription quota. No API keys, credits, external services or shell commands.
Wait for it to finish. Leave its output in the conversation folder. Do not modify project files.
Do not create further variations. If there is an error, return its code.
Brief: ${brief}`,
], { cwd: root, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 16 * 1024 * 1024 });
if (result.status !== 0) fail('Antigravity failed. Check local agy installation, login and subscription quota.');

// Headless sessions can finish without a final message. Only trust this run's artifact folder.
let id;
try {
  id = JSON.parse(result.stdout.split('\n', 1)[0]).conversation_id;
} catch {
  fail('Antigravity did not return a session.');
}
if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)) fail('Invalid session ID.');
const folder = join(homedir(), '.gemini/antigravity-cli/brain', id);
// The image subagent sometimes refines the first draft. Use its last export.
const files = readdirSync(folder, { withFileTypes: true })
  .filter(entry => entry.isFile() && /\.(png|jpe?g|webp)$/i.test(entry.name))
  .map(({name}) => ({name, time: statSync(join(folder, name)).mtimeMs}))
  .sort((a, b) => b.time - a.time);
if (!files.length) {
  if (/RESOURCE_EXHAUSTED|quota exceeded|exhausted your capacity/i.test(result.stdout)) fail('Included image quota exhausted. Wait for it to reset.');
  if (/503 UNAVAILABLE|No capacity available/i.test(result.stdout)) fail('Image model temporarily unavailable. Retry later.');
  fail(`No image returned. Check the Antigravity session with ID ${id}.`);
}
const source = files[0].name;
const name = stem + source.slice(source.lastIndexOf('.')).toLowerCase();
copyFileSync(join(folder, source), join(art, name), constants.COPYFILE_EXCL);
console.log(`assets/art/${name}`);
