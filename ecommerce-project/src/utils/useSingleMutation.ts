// Comments for this file are in CODE_NOTES.md under "src/utils/useSingleMutation.ts".
import { useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import type { UseMutationOptions } from '@tanstack/react-query';

export function useSingleMutation<TVariables = void, TContext = unknown>(
    options: UseMutationOptions<unknown, Error, TVariables, TContext>
) {
    const mutation = useMutation(options);
    const running = useRef(false);

    const mutate = (variables: TVariables, onSuccess?: () => void) => {
        if (running.current) return;
        running.current = true;
        mutation.mutate(variables, {
            onSuccess,
            onSettled: () => { running.current = false; },
        });
    };

    return { ...mutation, mutate };
}
