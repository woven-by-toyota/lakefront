import { type MouseEvent, type PointerEvent, useCallback, useEffect, useRef } from 'react';

const DEFAULT_DELAY_MS = 450;

/** Cancels the hold once the pointer travels this far, so scrolling a list never triggers it. */
const MOVE_TOLERANCE_PX = 10;

export interface UseLongPressProps {
    /** The action to run once the pointer has been held still for `delayMs`. */
    onLongPress: () => void;
    /** How long the pointer must be held before the action runs. This defaults to `450`. */
    delayMs?: number;
    /** Stops the hold being recognised at all, for a list already in the mode a hold would enter. */
    disabled?: boolean;
}

export interface UseLongPressResult {
    /** Spread onto the element that should respond to a press and hold. */
    handlers: {
        onPointerDown: (event: PointerEvent) => void;
        onPointerMove: (event: PointerEvent) => void;
        onPointerUp: () => void;
        onPointerCancel: () => void;
        onPointerLeave: () => void;
        onContextMenu: (event: MouseEvent) => void;
    };
    /**
     * True exactly once for the click that follows a fired long press. Call it from the element's
     * own `onClick` so a hold does not also run the tap action.
     */
    consumeSuppressedClick: () => boolean;
}

/**
 * Press and hold, which is the only touch stand-in for a desktop right-click. Used for entering a
 * selection mode on a list that has no room for an always-visible checkbox column.
 */
const useLongPress = ({
    onLongPress,
    delayMs = DEFAULT_DELAY_MS,
    disabled = false
}: UseLongPressProps): UseLongPressResult => {
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const originRef = useRef<{ x: number; y: number } | null>(null);
    const didFireRef = useRef(false);

    const clearTimer = useCallback(() => {
        if (timeoutRef.current !== null) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
    }, []);

    // An element can unmount mid-hold, for instance when the list behind it refetches
    useEffect(() => clearTimer, [clearTimer]);

    const onPointerDown = useCallback(
        (event: PointerEvent) => {
            if (disabled) {
                return;
            }

            didFireRef.current = false;
            originRef.current = { x: event.clientX, y: event.clientY };

            clearTimer();
            timeoutRef.current = setTimeout(() => {
                didFireRef.current = true;
                onLongPress();
            }, delayMs);
        },
        [clearTimer, delayMs, disabled, onLongPress]
    );

    const onPointerMove = useCallback(
        (event: PointerEvent) => {
            const origin = originRef.current;

            if (!origin || timeoutRef.current === null) {
                return;
            }

            const travelled = Math.abs(event.clientX - origin.x) + Math.abs(event.clientY - origin.y);

            if (travelled > MOVE_TOLERANCE_PX) {
                clearTimer();
            }
        },
        [clearTimer]
    );

    const onContextMenu = useCallback(
        (event: MouseEvent) => {
            // Suppresses the OS menu a touch hold would otherwise raise over the caller's handler
            if (!disabled) {
                event.preventDefault();
            }
        },
        [disabled]
    );

    const consumeSuppressedClick = useCallback(() => {
        const didFire = didFireRef.current;
        didFireRef.current = false;
        return didFire;
    }, []);

    return {
        handlers: {
            onPointerDown,
            onPointerMove,
            onPointerUp: clearTimer,
            onPointerCancel: clearTimer,
            onPointerLeave: clearTimer,
            onContextMenu
        },
        consumeSuppressedClick
    };
};

export default useLongPress;
