// Comments for this file are in CODE_NOTES.md under "scripts/comments.mjs".
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

export const NOTES_FILE = 'CODE_NOTES.md';

const SKIPPED_FOLDERS = new Set([
    'node_modules', 'dist', 'public', 'test-results', 'playwright-report',
    '.e2e-backend', '.vite-cache', 'recheck', 'corpus', 'coverage', '.git',
]);
const SKIPPED_FILES = new Set(['package.json', 'package-lock.json']);
const SCRIPT_KINDS = {
    '.ts': ts.ScriptKind.TS, '.tsx': ts.ScriptKind.TSX, '.js': ts.ScriptKind.JS,
    '.mjs': ts.ScriptKind.JS, '.cjs': ts.ScriptKind.JS, '.json': ts.ScriptKind.JSON,
};
const CHECKED_EXTENSIONS = new Set([...Object.keys(SCRIPT_KINDS), '.css', '.html']);

const KEPT = [
    /^\/\/\/\s*<reference\b/,
    /^\/[/*]\s*eslint-(disable|enable)/,
    /^\/[/*]\s*@ts-(ignore|expect-error|nocheck)/,
    /^\/\*\*?\s*@jsxImportSource/,
    /^#!/,
];
const DISCLAIMER = /^(?:\/\/|\/\*|<!--)\s*Comments for this file are in CODE_NOTES\.md under "([^"]+)"/;

export const toPosix = (path) => path.split(sep).join('/');

export function disclaimerFor(path) {
    const text = `Comments for this file are in ${NOTES_FILE} under "${path}".`;
    if (path.endsWith('.css')) return `/* ${text} */`;
    if (path.endsWith('.html')) return `<!-- ${text} -->`;
    return `// ${text}`;
}

export const disclaimerTarget = (comment) => DISCLAIMER.exec(comment)?.[1];
export const isKept = (comment) => KEPT.some((pattern) => pattern.test(comment));

function lineOf(text, position) {
    let line = 1;
    for (let i = 0; i < position; i++) if (text.charCodeAt(i) === 10) line++;
    return line;
}

function withRegex(text, pattern) {
    return [...text.matchAll(pattern)].map((match) => ({
        pos: match.index, end: match.index + match[0].length, text: match[0],
        line: lineOf(text, match.index), symbol: 'file',
    }));
}

const NAMED_KINDS = new Set([
    ts.SyntaxKind.FunctionDeclaration, ts.SyntaxKind.ClassDeclaration, ts.SyntaxKind.MethodDeclaration,
    ts.SyntaxKind.TypeAliasDeclaration, ts.SyntaxKind.InterfaceDeclaration, ts.SyntaxKind.PropertyAssignment,
    ts.SyntaxKind.PropertySignature, ts.SyntaxKind.EnumDeclaration,
]);
const TEST_CALLS = new Set(['it', 'test', 'describe', 'beforeAll', 'beforeEach', 'afterAll', 'afterEach']);

function nameOf(node, source) {
    if (ts.isVariableStatement(node)) {
        const first = node.declarationList.declarations[0];
        const keyword = node.declarationList.flags & ts.NodeFlags.Const ? 'const' : 'let';
        return first && ts.isIdentifier(first.name) ? `${keyword} ${first.name.text}` : undefined;
    }
    if (ts.isExpressionStatement(node) && ts.isCallExpression(node.expression)) {
        const call = node.expression;
        const callee = call.expression.getText(source);
        const [first] = call.arguments;
        const base = callee.split('.')[0];
        if (TEST_CALLS.has(base)) {
            return first && ts.isStringLiteralLike(first) ? `${callee}('${first.text}')` : `${callee}(…)`;
        }
        return undefined;
    }
    if (NAMED_KINDS.has(node.kind) && node.name) {
        const kind = ts.isFunctionDeclaration(node) ? 'function '
            : ts.isClassDeclaration(node) ? 'class '
            : ts.isTypeAliasDeclaration(node) ? 'type '
            : ts.isInterfaceDeclaration(node) ? 'interface ' : '';
        return kind + node.name.getText(source);
    }
    return undefined;
}

function symbolAt(source, pos) {
    const names = [];
    const visit = (node) => {
        if (node.pos > pos || pos >= node.end) return;
        const name = nameOf(node, source);
        if (name) names.push(name);
        ts.forEachChild(node, visit);
    };
    ts.forEachChild(source, visit);
    return names.length ? names.join(' › ') : 'top of file';
}

function withTypeScript(text, path) {
    const kind = SCRIPT_KINDS[extname(path)];
    const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, kind);
    const ranges = new Map();
    const jsxText = [];
    const add = (range) => { if (range) ranges.set(range.pos, range); };
    const walk = (node) => {
        if (node.kind === ts.SyntaxKind.JsxText) jsxText.push([node.pos, node.end]);
        for (const range of ts.getLeadingCommentRanges(text, node.pos) ?? []) add(range);
        for (const range of ts.getTrailingCommentRanges(text, node.end) ?? []) add(range);
        for (const child of node.getChildren(source)) walk(child);
    };
    walk(source);
    return [...ranges.values()]
        .filter((range) => !jsxText.some(([start, end]) => range.pos >= start && range.end <= end))
        .sort((a, b) => a.pos - b.pos)
        .map((range) => ({
            pos: range.pos, end: range.end, text: text.slice(range.pos, range.end),
            line: lineOf(text, range.pos), symbol: symbolAt(source, range.pos),
        }));
}

export function findComments(text, path) {
    const extension = extname(path);
    if (extension === '.css') return withRegex(text, /\/\*[\s\S]*?\*\//g);
    if (extension === '.html') return withRegex(text, /<!--[\s\S]*?-->/g);
    return withTypeScript(text, path);
}

export function listFiles(root, folder = root) {
    const files = [];
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
        if (entry.isDirectory()) {
            if (!SKIPPED_FOLDERS.has(entry.name)) files.push(...listFiles(root, join(folder, entry.name)));
        } else if (CHECKED_EXTENSIONS.has(extname(entry.name)) && !SKIPPED_FILES.has(entry.name)) {
            files.push(toPosix(relative(root, join(folder, entry.name))));
        }
    }
    return files.sort();
}

export function check(root) {
    const notesPath = join(root, NOTES_FILE);
    const notes = existsSync(notesPath) ? readFileSync(notesPath, 'utf8') : '';
    const problems = [];
    for (const path of listFiles(root)) {
        const comments = findComments(readFileSync(join(root, path), 'utf8'), path);
        for (const comment of comments) {
            if (isKept(comment.text)) continue;
            const target = disclaimerTarget(comment.text);
            if (target === undefined) {
                problems.push(`${path}:${comment.line}  Move this comment to ${NOTES_FILE} under "${path}" and keep only the disclaimer.`);
            } else if (target !== path) {
                problems.push(`${path}:${comment.line}  The disclaimer names "${target}". Change it to "${path}", and rename that section of ${NOTES_FILE} to match.`);
            } else if (!notes.includes(`\n## ${path}\n`)) {
                problems.push(`${path}:${comment.line}  ${NOTES_FILE} has no "## ${path}" section. Add it, or remove the disclaimer if the file has no notes.`);
            }
        }
    }
    return problems;
}

if (/[\\/]comments\.mjs$/.test(process.argv[1] ?? '')) {
    const root = join(dirname(fileURLToPath(import.meta.url)), '..');
    const problems = check(root);
    if (problems.length) {
        console.error(problems.join('\n'));
        console.error(`\n${problems.length} comment problem(s). Explanations live in ${NOTES_FILE}; each file keeps only its disclaimer line.`);
        process.exit(1);
    }
    console.log('No stray comments.');
}
