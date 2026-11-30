// Comments for this file are in CODE_NOTES.md under "src/queryClient.ts".
import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';

export function createQueryClient() {
    return new QueryClient({
        queryCache: new QueryCache({
            onError: (error, query) => console.error(`Could not load ${query.queryKey.join(' ')}`, error),
        }),
        mutationCache: new MutationCache({
            onError: (error) => console.error('A request failed', error),
        }),
        defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false },
        },
    });
}
