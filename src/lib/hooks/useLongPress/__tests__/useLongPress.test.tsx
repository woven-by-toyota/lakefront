import { fireEvent, render } from '@testing-library/react';
import useLongPress, { type UseLongPressProps } from '../useLongPress';

const DELAY_MS = 450;

const Target = ({ onClick, ...props }: UseLongPressProps & { onClick?: () => void }) => {
    const { handlers, consumeSuppressedClick } = useLongPress(props);

    return (
        <button
            type='button'
            data-testid='target'
            onClick={() => {
                if (consumeSuppressedClick()) {
                    return;
                }
                onClick?.();
            }}
            {...handlers}
        >
            hold me
        </button>
    );
};

// A MouseEvent carries clientX/clientY, which jsdom's missing PointerEvent cannot
const pointer = (element: HTMLElement, type: string, clientX = 0, clientY = 0) =>
    fireEvent(element, new MouseEvent(type, { bubbles: true, clientX, clientY }));

beforeEach(() => {
    jest.useFakeTimers();
});

afterEach(() => {
    jest.useRealTimers();
});

describe('useLongPress', () => {
    it('fires once the pointer has been held for the delay', () => {
        const onLongPress = jest.fn();
        const { getByTestId } = render(<Target onLongPress={onLongPress} />);

        pointer(getByTestId('target'), 'pointerdown');
        expect(onLongPress).not.toHaveBeenCalled();

        jest.advanceTimersByTime(DELAY_MS);
        expect(onLongPress).toHaveBeenCalledTimes(1);
    });

    it('does not fire when the pointer is released first', () => {
        const onLongPress = jest.fn();
        const { getByTestId } = render(<Target onLongPress={onLongPress} />);

        pointer(getByTestId('target'), 'pointerdown');
        jest.advanceTimersByTime(DELAY_MS - 50);
        pointer(getByTestId('target'), 'pointerup');
        jest.advanceTimersByTime(DELAY_MS);

        expect(onLongPress).not.toHaveBeenCalled();
    });

    it('cancels once the pointer travels past the tolerance, so scrolling never fires it', () => {
        const onLongPress = jest.fn();
        const { getByTestId } = render(<Target onLongPress={onLongPress} />);

        pointer(getByTestId('target'), 'pointerdown', 0, 0);
        pointer(getByTestId('target'), 'pointermove', 0, 40);
        jest.advanceTimersByTime(DELAY_MS);

        expect(onLongPress).not.toHaveBeenCalled();
    });

    it('survives a small wobble within the tolerance', () => {
        const onLongPress = jest.fn();
        const { getByTestId } = render(<Target onLongPress={onLongPress} />);

        pointer(getByTestId('target'), 'pointerdown', 0, 0);
        pointer(getByTestId('target'), 'pointermove', 2, 3);
        jest.advanceTimersByTime(DELAY_MS);

        expect(onLongPress).toHaveBeenCalledTimes(1);
    });

    it('takes a custom delay', () => {
        const onLongPress = jest.fn();
        const { getByTestId } = render(
            <Target
                onLongPress={onLongPress}
                delayMs={900}
            />
        );

        pointer(getByTestId('target'), 'pointerdown');
        jest.advanceTimersByTime(DELAY_MS);
        expect(onLongPress).not.toHaveBeenCalled();

        jest.advanceTimersByTime(450);
        expect(onLongPress).toHaveBeenCalledTimes(1);
    });

    it('does nothing at all while disabled', () => {
        const onLongPress = jest.fn();
        const { getByTestId } = render(
            <Target
                onLongPress={onLongPress}
                disabled
            />
        );

        pointer(getByTestId('target'), 'pointerdown');
        jest.advanceTimersByTime(DELAY_MS);

        expect(onLongPress).not.toHaveBeenCalled();
    });

    it('suppresses exactly the one click that follows a fired hold', () => {
        const onClick = jest.fn();
        const { getByTestId } = render(
            <Target
                onLongPress={jest.fn()}
                onClick={onClick}
            />
        );

        pointer(getByTestId('target'), 'pointerdown');
        jest.advanceTimersByTime(DELAY_MS);
        fireEvent.click(getByTestId('target'));
        expect(onClick).not.toHaveBeenCalled();

        // the next click is an ordinary tap again
        fireEvent.click(getByTestId('target'));
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('leaves an ordinary tap alone', () => {
        const onClick = jest.fn();
        const { getByTestId } = render(
            <Target
                onLongPress={jest.fn()}
                onClick={onClick}
            />
        );

        pointer(getByTestId('target'), 'pointerdown');
        pointer(getByTestId('target'), 'pointerup');
        fireEvent.click(getByTestId('target'));

        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('suppresses the context menu a touch hold would raise, unless disabled', () => {
        const { getByTestId, rerender } = render(<Target onLongPress={jest.fn()} />);

        expect(fireEvent.contextMenu(getByTestId('target'))).toBe(false);

        rerender(
            <Target
                onLongPress={jest.fn()}
                disabled
            />
        );
        expect(fireEvent.contextMenu(getByTestId('target'))).toBe(true);
    });

    it('clears a pending hold when the element unmounts mid-press', () => {
        const onLongPress = jest.fn();
        const { getByTestId, unmount } = render(<Target onLongPress={onLongPress} />);

        pointer(getByTestId('target'), 'pointerdown');
        unmount();
        jest.advanceTimersByTime(DELAY_MS);

        expect(onLongPress).not.toHaveBeenCalled();
    });
});
