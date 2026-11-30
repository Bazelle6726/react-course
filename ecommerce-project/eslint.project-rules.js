// Comments for this file are in CODE_NOTES.md under "eslint.project-rules.js".
const AXIOS_OUTSIDE_API =
    'Talk to the backend through src/api.ts. The README promises "every request to the backend" ' +
    'lives there, so loading, errors and cart refreshes stay in one place. Add a function to ' +
    'api.ts (for example addToCart(productId, quantity)) and call that instead of axios.';

const PLAIN_USE_MUTATION =
    'Use useSingleMutation from src/utils/useSingleMutation.ts instead. With plain useMutation a ' +
    'fast double-click can send the same request twice (for example two orders), because ' +
    'isPending only disables the button on the next render.';

const POP_UP =
    'Show the problem next to the button instead: a <div className="action-error" role="alert">. ' +
    'Pop-ups block the whole page, and the browser tests fail on any alert() or confirm().';

const FETCH_OUTSIDE_API =
    'Talk to the backend through src/api.ts, not with fetch() or XMLHttpRequest here. A request ' +
    'made outside api.ts skips the shared cache, so other components never see what it changed. ' +
    'Add a function to api.ts that uses axios and call that instead.';

const HAND_WRITTEN_QUERY_KEY =
    'Use a key from src/api.ts (for example cartQuery.queryKey or ordersQuery.queryKey) instead of ' +
    'writing the array here. Keys are matched by their start, so refreshing the cart also refreshes ' +
    'the totals; a hand-written key that drifts from api.ts silently stops being refreshed.';

const PLAYWRIGHT_DIRECTLY =
    'Import test and expect from \'./fixtures\' instead. The fixtures reset the test backend before ' +
    'every test and fail it on console errors or pop-ups; a test built on @playwright/test directly ' +
    'gets neither, and can depend on data left by the test before it.';

const BANNED_HOOKS = {
    useEffect: 'Derive the value during render, do it in the event handler, give the component a key, ' +
        'load data through src/api.ts, or use useSyncExternalStore. To cancel a timer when the ' +
        'component goes away, use useTimeout from src/adapters/useTimeout.ts.',
    useLayoutEffect: 'Use a ref callback for DOM work; otherwise see the useEffect rewrites.',
    useInsertionEffect: 'Only CSS-in-JS libraries need this.',
    useMemo: 'Compute the value directly; React Compiler (vite.config.ts) handles memoization.',
    useCallback: 'Use a plain function; React Compiler (vite.config.ts) handles memoization.',
    useImperativeHandle: 'Lift the state up and pass props down instead.',
};
const banned = (hook) => `${hook} is banned (needs nuance). ${BANNED_HOOKS[hook]}`;

const ADAPTERS = 'src/adapters/**';

const POP_UPS = ['alert', 'confirm', 'prompt'];
const NETWORK_GLOBALS = ['fetch', 'XMLHttpRequest'];
const restrictGlobals = (names, message) => names.map((name) => ({ name, message }));
const restrictWindow = (names, message) => names.map((property) => ({ object: 'window', property, message }));

const AXIOS = { name: 'axios', message: AXIOS_OUTSIDE_API };
const USE_MUTATION = { name: '@tanstack/react-query', importNames: ['useMutation'], message: PLAIN_USE_MUTATION };
const HOOK_IMPORTS = Object.keys(BANNED_HOOKS).map((hook) => ({ name: 'react', importNames: [hook], message: banned(hook) }));
const HOOK_PROPERTIES = Object.keys(BANNED_HOOKS).map((hook) => ({ object: 'React', property: hook, message: banned(hook) }));
const imports = (...paths) => ['error', { paths: paths.flat() }];

export const projectRules = [
    {
        files: ['src/**/*.{ts,tsx}'],
        rules: {
            'no-restricted-imports': imports(HOOK_IMPORTS),
            'no-restricted-properties': ['error', ...HOOK_PROPERTIES],
        },
    },
    {
        files: ['src/**/*.{ts,tsx}'],
        ignores: [
            'src/api.ts',
            'src/utils/useSingleMutation.ts',
            'src/**/*.test.{ts,tsx}',
            'src/test-utils.tsx',
        ],
        rules: {
            'no-restricted-imports': imports(AXIOS, USE_MUTATION, HOOK_IMPORTS),
        },
    },
    {
        files: ['src/utils/useSingleMutation.ts'],
        rules: {
            'no-restricted-imports': imports(AXIOS, HOOK_IMPORTS),
        },
    },

    {
        files: ['src/**/*.{ts,tsx}'],
        ignores: ['src/**/*.test.{ts,tsx}'],
        rules: {
            'no-restricted-globals': ['error',
                ...restrictGlobals(POP_UPS, POP_UP),
                ...restrictGlobals(NETWORK_GLOBALS, FETCH_OUTSIDE_API),
            ],
            'no-restricted-properties': ['error',
                ...restrictWindow(POP_UPS, POP_UP),
                ...restrictWindow(NETWORK_GLOBALS, FETCH_OUTSIDE_API),
                ...HOOK_PROPERTIES,
            ],
        },
    },
    {
        files: ['src/api.ts'],
        rules: {
            'no-restricted-globals': ['error', ...restrictGlobals(POP_UPS, POP_UP)],
            'no-restricted-properties': ['error', ...restrictWindow(POP_UPS, POP_UP), ...HOOK_PROPERTIES],
        },
    },

    {
        files: ['src/**/*.{ts,tsx}'],
        ignores: ['src/api.ts', 'src/**/*.test.{ts,tsx}'],
        rules: {
            'no-restricted-syntax': ['error', {
                selector: 'Property[key.name="queryKey"] > ArrayExpression',
                message: HAND_WRITTEN_QUERY_KEY,
            }],
        },
    },

    {
        files: ['e2e/**/*.ts'],
        ignores: ['e2e/fixtures.ts'],
        rules: {
            'no-restricted-imports': imports({ name: '@playwright/test', message: PLAYWRIGHT_DIRECTLY }),
        },
    },

    {
        files: [ADAPTERS],
        rules: {
            'no-restricted-imports': imports(AXIOS, USE_MUTATION),
            'no-restricted-properties': ['error',
                ...restrictWindow(POP_UPS, POP_UP),
                ...restrictWindow(NETWORK_GLOBALS, FETCH_OUTSIDE_API),
            ],
        },
    },
];
