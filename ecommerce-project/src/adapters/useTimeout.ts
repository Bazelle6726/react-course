// Comments for this file are in CODE_NOTES.md under "src/adapters/useTimeout.ts".
import { useEffect, useRef } from 'react';

export function useTimeout() {
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);

    return {
        start: (callback: () => void, ms: number) => {
            clearTimeout(timer.current);
            timer.current = setTimeout(callback, ms);
        },
        cancel: () => clearTimeout(timer.current),
    };
}
