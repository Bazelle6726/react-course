// Comments for this file are in CODE_NOTES.md under "fuzz/run-property.ts".
import fc from 'fast-check';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const corpusDir = join(dirname(fileURLToPath(import.meta.url)), 'corpus');
export const FUZZ_SECONDS = Number(process.env.FUZZ_SECONDS ?? 45);

export type FuzzResult = {
    name: string;
    seconds: number;
    inputsTried: number;
    failed: boolean;
    counterexample?: unknown;
    error?: string;
    seed: number;
};

export async function runProperty<Ts extends [unknown, ...unknown[]]>(
    name: string,
    property: fc.IAsyncPropertyWithHooks<Ts> | fc.IPropertyWithHooks<Ts>,
): Promise<FuzzResult> {
    const corpusFile = join(corpusDir, `${name}.json`);
    const saved = existsSync(corpusFile) ? JSON.parse(readFileSync(corpusFile, 'utf8')) : null;
    const started = Date.now();
    const deadline = started + FUZZ_SECONDS * 1000;

    const isAsync = property.isAsync();
    let inputsTried = 0;
    let details: fc.RunDetails<Ts>;
    let firstSlice = true;
    do {
        const slice: fc.Parameters<Ts> = isAsync
            ? { numRuns: 10 }
            : {
                numRuns: Number.MAX_SAFE_INTEGER,
                interruptAfterTimeLimit: Math.max(1, Math.min(2000, deadline - Date.now())),
                markInterruptAsFailure: false,
            };
        details = await fc.check(property as fc.IAsyncProperty<Ts>, {
            ...slice,
            examples: firstSlice && saved ? [saved.counterexample as Ts] : [],
        });
        firstSlice = false;
        inputsTried += details.numRuns;
        await new Promise((resolve) => setImmediate(resolve));
    } while (!details.failed && Date.now() < deadline);

    const result: FuzzResult = {
        name,
        seconds: Math.round((Date.now() - started) / 100) / 10,
        inputsTried,
        failed: details.failed,
        seed: details.seed,
    };
    if (details.failed) {
        result.counterexample = details.counterexample;
        result.error = String((details.errorInstance as Error | undefined)?.message ?? details.errorInstance);
        mkdirSync(corpusDir, { recursive: true });
        writeFileSync(corpusFile, JSON.stringify({
            property: name,
            counterexample: details.counterexample,
            error: result.error,
            seed: details.seed,
            path: details.counterexamplePath,
        }, null, 2) + '\n');
    }

    console.log(`[fuzz] ${name}: ${result.failed ? 'FAILED' : 'passed'} after ${result.inputsTried} inputs in ${result.seconds}s`
        + (result.failed ? `\n[fuzz]   smallest failing input: ${JSON.stringify(result.counterexample)}\n[fuzz]   ${result.error}` : ''));
    return result;
}
