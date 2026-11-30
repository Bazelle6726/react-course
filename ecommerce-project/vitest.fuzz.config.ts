// Comments for this file are in CODE_NOTES.md under "vitest.fuzz.config.ts".
import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        environment: 'node',
        include: ['fuzz/**/*.fuzz.test.ts'],
        fileParallelism: false,
        testTimeout: 10 * 60 * 1000,
        hookTimeout: 60 * 1000,
    },
});
