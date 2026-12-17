import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const args = process.argv.slice(2);
const langArg = args.find((a) => a.startsWith('--lang='))?.split('=')[1] ?? 'en';
const onlyArg = args.find((a) => a.startsWith('--only='))?.split('=')[1];
const onlySlugs = onlyArg
  ? new Set(onlyArg.split(',').map((s) => s.trim()).filter(Boolean))
  : null;
const missingOnly = args.includes('--missing');
const targetLangs = langArg === 'all' ? ['en', 'es'] : [langArg];

for (const lang of targetLangs) {
  if (lang !== 'en' && lang !== 'es') {
    console.error(`Unsupported --lang=${lang}. Use en, es, or all.`);
    process.exit(1);
  }
}

// Parse MOVEMENT_MAPPINGS from src/lib/art/aliases.ts so audio slugs stay 1:1 with runtime lookups
const aliasesSrc = fs.readFileSync('src/lib/art/aliases.ts', 'utf8');
const mappingRegex = /\{\s*canonicalName:\s*(['"])(.*?)\1,\s*audioSlug:\s*(['"])(.*?)\3\s*\}/g;
const movementMappings = [];
for (const match of aliasesSrc.matchAll(mappingRegex)) {
  movementMappings.push({ canonicalName: match[2], audioSlug: match[4] });
}

// Parse Spanish movement names from src/lib/i18n/catalog.es.ts
const catalogEsSrc = fs.readFileSync('src/lib/i18n/catalog.es.ts', 'utf8');
const esMovementNames = new Map();
const esEntryRegex = /^\t(['"])(.*?)\1:\s*\{\s*\n\s*name:\s*(['"])(.*?)\3/gm;
for (const match of catalogEsSrc.matchAll(esEntryRegex)) {
  esMovementNames.set(match[2], match[4]);
}

const GENERAL_CUES = {
  en: [
    { slug: 'get-ready', phrase: 'Get ready' },
    { slug: 'switch-sides', phrase: 'Switch sides' },
    { slug: 'each-side', phrase: 'Each side' },
    { slug: 'rest', phrase: 'Rest' },
    { slug: 'halfway', phrase: 'Halfway' },
    { slug: 'practice-complete', phrase: 'Practice complete' },
    { slug: 'next-up', phrase: 'Next up' },
  ],
  es: [
    { slug: 'get-ready', phrase: 'Prepárate' },
    { slug: 'switch-sides', phrase: 'Cambia de lado' },
    { slug: 'each-side', phrase: 'Cada lado' },
    { slug: 'rest', phrase: 'Descansa' },
    { slug: 'halfway', phrase: 'A la mitad' },
    { slug: 'practice-complete', phrase: 'Práctica completada' },
    { slug: 'next-up', phrase: 'Siguiente' },
  ],
};

const VOICE_BY_LANG = {
  en: { voice: 'Samantha', rate: 170, dir: 'static/audio/cues' },
  es: { voice: 'Paulina', rate: 170, dir: 'static/audio/cues/es' },
};

function sanitizeTtsPhrase(phrase, lang) {
  if (lang === 'es') {
    return phrase.replace(/90\/90/g, '90 90');
  }
  return phrase;
}

for (const lang of targetLangs) {
  const { voice, rate, dir } = VOICE_BY_LANG[lang];
  const outputDir = path.resolve(dir);
  fs.mkdirSync(outputDir, { recursive: true });

  const movementCues = movementMappings.map(({ canonicalName, audioSlug }) => {
    const phrase =
      lang === 'es' ? (esMovementNames.get(canonicalName) ?? canonicalName) : canonicalName;
    return { slug: audioSlug, phrase };
  });

  const allCues = [...GENERAL_CUES[lang], ...movementCues].filter((cue) => {
    if (onlySlugs && !onlySlugs.has(cue.slug)) return false;
    if (missingOnly && fs.existsSync(path.join(outputDir, `${cue.slug}.mp3`))) return false;
    return true;
  });

  if (allCues.length === 0) {
    console.log(`No matching ${lang.toUpperCase()} cues to generate.`);
    continue;
  }

  console.log(`Generating ${allCues.length} ${lang.toUpperCase()} audio cues (${voice})...`);

  let successCount = 0;
  for (const cue of allCues) {
    const mp3Path = path.join(outputDir, `${cue.slug}.mp3`);
    const aiffPath = `/tmp/cue_${lang}_${cue.slug}.aiff`;
    const spoken = sanitizeTtsPhrase(cue.phrase, lang).replace(/"/g, '\\"');

    try {
      execSync(`say -v "${voice}" -r ${rate} "${spoken}" -o "${aiffPath}"`, { stdio: 'ignore' });
      execSync(
        `ffmpeg -y -i "${aiffPath}" -af "loudnorm=I=-19:TP=-1.5:LRA=7" -codec:a libmp3lame -b:a 64k -ac 1 "${mp3Path}"`,
        { stdio: 'ignore' }
      );
      if (fs.existsSync(aiffPath)) fs.unlinkSync(aiffPath);
      successCount++;
    } catch (err) {
      console.error(`Failed to generate ${lang}/${cue.slug}:`, err.message);
    }
  }

  console.log(`Successfully generated ${successCount} of ${allCues.length} audio cues in ${dir}/`);
}
