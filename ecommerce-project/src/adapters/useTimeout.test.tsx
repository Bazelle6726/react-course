import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useTimeout } from './useTimeout';

let timer: ReturnType<typeof useTimeout>;
function Probe() {
    timer = useTimeout();
    return null;
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

it('runs the callback once the time is up', () => {
    render(<Probe />);
    const callback = vi.fn();
    timer.start(callback, 300);
    act(() => vi.advanceTimersByTime(299));
    expect(callback).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(callback).toHaveBeenCalledOnce();
});

it('starting again replaces the timer that was waiting', () => {
    render(<Probe />);
    const first = vi.fn();
    const second = vi.fn();
    timer.start(first, 300);
    timer.start(second, 300);
    act(() => vi.advanceTimersByTime(300));
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledOnce();
});

it('cancel stops the timer that was waiting', () => {
    render(<Probe />);
    const callback = vi.fn();
    timer.start(callback, 300);
    timer.cancel();
    act(() => vi.advanceTimersByTime(300));
    expect(callback).not.toHaveBeenCalled();
});

it('a timer still waiting when the component goes away never runs', () => {
    const { unmount } = render(<Probe />);
    const callback = vi.fn();
    timer.start(callback, 300);
    unmount();
    act(() => vi.advanceTimersByTime(300));
    expect(callback).not.toHaveBeenCalled();
});

it('keeps the same timer across re-renders', () => {
    const { rerender } = render(<Probe />);
    const callback = vi.fn();
    timer.start(callback, 300);
    rerender(<Probe />);
    act(() => vi.advanceTimersByTime(300));
    expect(callback).toHaveBeenCalledOnce();
});
