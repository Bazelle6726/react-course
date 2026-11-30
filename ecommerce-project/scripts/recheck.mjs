// Comments for this file are in CODE_NOTES.md under "scripts/recheck.mjs".
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = join(dirname(fileURLToPath(import.meta.url)), '..');
const resultsDir = join(project, 'recheck');
const realDatabase = join(project, '..', 'Ecommerce-backend', 'database.sqlite');
const note = process.argv.slice(2).join(' ').trim();
const fuzzSeconds = Number(process.env.FUZZ_SECONDS ?? 45);

const stripColours = (text) => text.replace(/\x1b\[[0-9;]*m/g, '');
const lastLines = (text, count) => text.trimEnd().split(/\r?\n/).slice(-count).join('\n');
const fingerprint = (file) => existsSync(file)
    ? createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 16)
    : 'no file';

function run(command) {
    const started = Date.now();
    const result = spawnSync(command, {
        cwd: project,
        shell: true,
        encoding: 'utf8',
        env: { ...process.env, FORCE_COLOR: '0', FUZZ_SECONDS: String(fuzzSeconds) },
        maxBuffer: 64 * 1024 * 1024,
    });
    return {
        passed: result.status === 0,
        seconds: Math.round((Date.now() - started) / 1000),
        output: stripColours(`${result.stdout ?? ''}${result.stderr ?? ''}`),
    };
}

const checks = [
    {
        name: 'Type check',
        command: 'npm run -s typecheck',
        summary: (out, passed) => (passed ? 'No type errors' : `${(out.match(/error TS/g) ?? []).length} type errors`),
    },
    {
        name: 'Lint (project rules and comment check)',
        command: 'npm run -s lint',
        summary: (out, passed) => (passed ? 'No problems' : (out.match(/✖ (\d+ problems?[^\n]*)/)?.[1] ?? 'Failed')),
    },
    {
        name: 'Unit tests',
        command: 'npx vitest run',
        summary: (out) => out.match(/Tests\s+(.+?)\s*$/m)?.[1] ?? 'No summary found',
    },
    {
        name: `Property tests (${fuzzSeconds}s each)`,
        command: 'npx vitest run --config vitest.fuzz.config.ts',
        summary: (out) => out.match(/Tests\s+(.+?)\s*$/m)?.[1] ?? 'No summary found',
        details: (out) => [...out.matchAll(/\[fuzz\] (\S+): (passed|FAILED) after (\d+) inputs in ([\d.]+)s/g)]
            .map(([, property, verdict, inputs, seconds]) =>
                `| ${property} | ${verdict === 'passed' ? 'Passed' : '**Failed**'} | ${Number(inputs).toLocaleString('en-GB')} | ${seconds}s |`),
    },
    {
        name: 'Build',
        command: 'npm run -s build',
        summary: (out, passed) => (passed ? (out.match(/built in [\d.]+m?s/)?.[0] ?? 'Built') : 'Build failed'),
    },
    {
        name: 'Browser tests',
        command: 'npx playwright test',
        summary: (out) => [out.match(/(\d+) passed/)?.[0], out.match(/(\d+) failed/)?.[0], out.match(/(\d+) flaky/)?.[0]]
            .filter(Boolean).join(', ') || 'No summary found',
    },
];

mkdirSync(resultsDir, { recursive: true });
const previous = readdirSync(resultsDir)
    .map((file) => Number(file.match(/-check-(\d+)\.md$/)?.[1]))
    .filter((n) => Number.isInteger(n));
const checkNumber = previous.length ? Math.max(...previous) + 1 : 1;

const startedAt = new Date();
const pad = (n) => String(n).padStart(2, '0');
const date = `${startedAt.getFullYear()}-${pad(startedAt.getMonth() + 1)}-${pad(startedAt.getDate())}`;
const time = `${pad(startedAt.getHours())}:${pad(startedAt.getMinutes())}`;
const git = (...args) => (spawnSync('git', args, { cwd: project, encoding: 'utf8' }).stdout ?? '').trim();
const branch = git('rev-parse', '--abbrev-ref', 'HEAD');
const commit = git('log', '-1', '--format=%h %s');
const uncommitted = git('status', '--short').split('\n').filter(Boolean).length;
const databaseBefore = fingerprint(realDatabase);

console.log(`Check ${checkNumber} (${date} ${time})`);
const results = [];
for (const check of checks) {
    process.stdout.write(`  ${check.name}… `);
    const result = run(check.command);
    const summary = check.summary(result.output, result.passed);
    console.log(`${result.passed ? 'passed' : 'FAILED'}: ${summary} (${result.seconds}s)`);
    results.push({ ...check, ...result, summaryText: summary });
}
const databaseAfter = fingerprint(realDatabase);
const allPassed = results.every((result) => result.passed) && databaseBefore === databaseAfter;

const lines = [
    `# Check ${checkNumber}: ${date}`,
    '',
    `**Result: ${allPassed ? 'all checks passed' : 'something failed'}**`,
    '',
    `- **Date:** ${date} at ${time}`,
    `- **Check number:** ${checkNumber}`,
    `- **Branch:** ${branch}`,
    `- **Last commit:** ${commit}${uncommitted ? ` (plus ${uncommitted} uncommitted changes)` : ''}`,
    ...(note ? [`- **Note:** ${note}`] : []),
    '',
    '| Check | Result | Summary | Time |',
    '|---|---|---|---|',
    ...results.map((r) => `| ${r.name} | ${r.passed ? 'Passed' : '**Failed**'} | ${r.summaryText} | ${r.seconds}s |`),
    `| Real database untouched | ${databaseBefore === databaseAfter ? 'Passed' : '**Failed**'} | Ecommerce-backend/database.sqlite fingerprint ${databaseBefore} before, ${databaseAfter} after | |`,
    '',
];

for (const result of results) {
    const details = result.details?.(result.output) ?? [];
    if (details.length) {
        lines.push(`## ${result.name}`, '', '| Property | Result | Inputs tried | Time |', '|---|---|---|---|', ...details, '');
    }
}
for (const result of results.filter((r) => !r.passed)) {
    lines.push(`## What failed: ${result.name}`, '', `\`${result.command}\`, last 40 lines:`, '', '```', lastLines(result.output, 40), '```', '');
}

const file = join(resultsDir, `${date}-check-${checkNumber}.md`);
writeFileSync(file, lines.join('\n'));
console.log(`\nSaved recheck/${date}-check-${checkNumber}.md`);
process.exit(allPassed ? 0 : 1);
