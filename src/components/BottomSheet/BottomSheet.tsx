import { type FC, type PointerEvent, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import usePopover, { PopoverContent, type PortalStyles } from 'src/lib/hooks/usePopover';
import theme from 'src/styles/theme';
import { ReactComponent as CloseIcon } from './assets/closeIcon.svg';
import {
    SheetBackdrop,
    SheetBody,
    SheetCloseButton,
    SheetFooter,
    SheetGrabber,
    SheetHandle,
    SheetHeader,
    SheetSurface,
    SheetTitle
} from './bottomSheetStyles';

/** Below this the header and footer would be all that is left of the sheet. */
const MIN_HEIGHT = 220;

/** Leaves the sheet short of the very top, so the page behind it stays visible. */
const MAX_VIEWPORT_FRACTION = 0.95;

export interface BottomSheetProps {
    /**
     * The visibility of the sheet. State is not managed here and must be maintained in the parent
     * component.
     */
    open: boolean;
    /**
     * The action to run when close is triggered, by the close control, the backdrop or the escape
     * key.
     */
    onClose(): void;
    /**
     * The heading shown at the top of the sheet, beside the close control.
     */
    title: ReactNode;
    /**
     * The sheet's main content. It scrolls when it is taller than the sheet.
     */
    children?: ReactNode;
    /**
     * Content pinned below the scrolling body, for the sheet's confirming actions.
     */
    footer?: ReactNode;
    /**
     * The share of the viewport the sheet may occupy before the handle is dragged. Until then the
     * sheet hugs its own content. This defaults to `88vh`.
     */
    maxHeight?: string;
    /**
     * The stacking order of the sheet and its backdrop. It defaults to just below the theme's modal
     * tier, so a dialog opened from inside the sheet is not covered by the sheet's own backdrop.
     * Set it when the consuming application has its own fixed surface in that range.
     */
    zIndex?: number;
    /**
     * This is the id to assign to the appended div the sheet renders through.
     */
    portalId?: string;
    /**
     * The classes to pass to the sheet's surface.
     */
    className?: string;
}

/**
 * BottomSheet Component
 *
 * The BottomSheet component is a surface that rises from the bottom edge of the viewport, which is
 * how a blocking dialog reads on a phone. It carries a grab handle, a titled header, a scrolling
 * body and an optional pinned footer.
 *
 * Unlike `Drawer`, which is anchored to the side and sits inline, this renders through a portal over
 * a backdrop, so a scrolling container cannot clip it. The handle resizes the sheet: dragging it up
 * or down sets an explicit height, so a long list can be opened out or pushed down to see the page
 * behind it.
 */
const BottomSheet: FC<BottomSheetProps> = ({
    open,
    onClose,
    title,
    children,
    footer,
    maxHeight = '88vh',
    zIndex = theme.zIndex.modal - 1,
    portalId,
    className
}) => {
    const [backdrop, setBackdrop] = useState<HTMLElement | null>(null);
    // Mounting at the closed transform and flipping it on the next frame is what plays the slide.
    // Rendering the sheet only while open keeps its content out of the DOM the rest of the time.
    const [hasEntered, setHasEntered] = useState(false);
    const [heightPx, setHeightPx] = useState<number | null>(null);
    const dragRef = useRef<{ startY: number; startHeight: number } | null>(null);

    // The portal takes the backdrop's own class, which is how Modal does it in this library, so the
    // portaled sheet is dimmed and bottom-aligned exactly as the inline container would be
    const portalStyles: PortalStyles = useMemo(
        () => (backdrop ? { className: backdrop.className, styles: { display: open ? 'flex' : 'none' } } : {}),
        [backdrop, open]
    );

    const { portal } = usePopover({
        popoverContainer: backdrop,
        portalStyles,
        portalId,
        renderInPortal: true
    });

    // A click that lands on the backdrop itself, rather than on the sheet, closes
    useEffect(() => {
        if (!portal) {
            return;
        }

        portal.onclick = (event) => {
            if (event.target === portal) {
                onClose();
            }
        };

        return () => {
            portal.onclick = null;
        };
    }, [portal, onClose]);

    useEffect(() => {
        if (!open) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [open, onClose]);

    // The page behind must not scroll under the sheet, as it must not under a modal
    useEffect(() => {
        if (!open) {
            return;
        }

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [open]);

    // Each opening starts at the content's own height again rather than the last drag
    useEffect(() => {
        if (!open) {
            setHeightPx(null);
            setHasEntered(false);
            return;
        }

        const frame = requestAnimationFrame(() => setHasEntered(true));

        return () => cancelAnimationFrame(frame);
    }, [open]);

    const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
        const sheet = event.currentTarget.parentElement;

        if (!sheet) {
            return;
        }

        dragRef.current = {
            startY: event.clientY,
            startHeight: sheet.getBoundingClientRect().height
        };
        event.currentTarget.setPointerCapture(event.pointerId);
    };

    const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
        const drag = dragRef.current;

        if (!drag) {
            return;
        }

        // Dragging up grows the sheet, so the delta is inverted
        const next = drag.startHeight + (drag.startY - event.clientY);
        const limit = Math.round(window.innerHeight * MAX_VIEWPORT_FRACTION);

        setHeightPx(Math.min(Math.max(next, MIN_HEIGHT), limit));
    };

    const endDrag = () => {
        dragRef.current = null;
    };

    return (
        <SheetBackdrop
            ref={setBackdrop}
            isOpen={open}
            zIndex={zIndex}
            onClick={onClose}
        >
            <PopoverContent
                portal={portal}
                deps={[open, hasEntered, heightPx, title, children, footer]}
            >
                {open && (
                    <SheetSurface
                        className={className}
                        isOpen={hasEntered}
                        maxHeight={maxHeight}
                        heightPx={heightPx}
                        role='dialog'
                        aria-modal='true'
                        // The backdrop closes on click, so a click on the sheet must not reach it
                        onClick={(event) => event.stopPropagation()}
                    >
                        <SheetGrabber
                            aria-label='Resize sheet'
                            onPointerDown={handlePointerDown}
                            onPointerMove={handlePointerMove}
                            onPointerUp={endDrag}
                            onPointerCancel={endDrag}
                        >
                            <SheetHandle />
                        </SheetGrabber>
                        <SheetHeader>
                            <SheetTitle>{title}</SheetTitle>
                            <SheetCloseButton
                                type='button'
                                aria-label='Close'
                                onClick={onClose}
                            >
                                <CloseIcon />
                            </SheetCloseButton>
                        </SheetHeader>
                        <SheetBody>{children}</SheetBody>
                        {footer && <SheetFooter>{footer}</SheetFooter>}
                    </SheetSurface>
                )}
            </PopoverContent>
        </SheetBackdrop>
    );
};

export default BottomSheet;
