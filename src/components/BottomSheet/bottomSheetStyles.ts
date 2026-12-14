import styled from '@emotion/styled';

/** Height of the strip that responds to the resize drag, so the target is not the 44x4 bar itself. */
const GRABBER_HEIGHT = 24;

/** Below this the header and footer would be all that is left of the sheet. */
export const SHEET_MIN_HEIGHT = 220;

/** Leaves the sheet short of the very top, so the page behind it stays visible. */
export const SHEET_MAX_VIEWPORT_FRACTION = 0.95;

/** How long the sheet takes to rise, matching the easing a drawer normally uses. */
const SLIDE_MS = 225;

/**
 * Dims the page and holds the sheet against the bottom edge. Rendered inline as the sheet's own
 * container, and its class is copied onto the portal so the portaled sheet looks the same.
 */
export const SheetBackdrop = styled.div<{
    isOpen: boolean;
    zIndex: number;
}>(({ isOpen, zIndex }) => ({
    display: isOpen ? 'flex' : 'none',
    alignItems: 'flex-end',
    justifyContent: 'center',
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    zIndex,
    backgroundColor: 'rgba(0, 0, 0, 0.4)'
}));

export const SheetSurface = styled.div<{
    isOpen: boolean;
    maxHeight: string;
    initialHeight?: string;
    heightPx?: number | null;
}>(({ theme, isOpen, maxHeight, initialHeight, heightPx }) => ({
    display: 'flex',
    flexDirection: 'column',
    boxSizing: 'border-box',
    width: '100%',
    // Opens at initialHeight when given and hugs its content otherwise, then takes the height the
    // drag set. The drag wins because it is the more recent instruction from the user.
    maxHeight: heightPx ? 'none' : maxHeight,
    height: heightPx ? `${heightPx}px` : initialHeight,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    backgroundColor: theme.backgrounds.primary,
    color: theme.foregrounds.primary,
    boxShadow: `0 -4px 16px ${theme.shadowColors.boxShadow}`,
    // Rises from the bottom edge rather than appearing in place
    transform: isOpen ? 'translateY(0)' : 'translateY(100%)',
    transition: `transform ${SLIDE_MS}ms cubic-bezier(0, 0, 0.2, 1)`
}));

/** The resize handle, sized so the touch area is the whole strip. */
export const SheetGrabber = styled.div({
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
    height: GRABBER_HEIGHT,
    cursor: 'ns-resize',
    // Stops the browser claiming the drag as a scroll before the handler sees it
    touchAction: 'none'
});

export const SheetHandle = styled.div(({ theme }) => ({
    width: 44,
    height: 4,
    pointerEvents: 'none',
    borderRadius: 2,
    backgroundColor: theme.borderColors.pronounced
}));

export const SheetHeader = styled.div(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
    padding: '8px 8px 8px 16px',
    borderBottom: `1px solid ${theme.borderColors.primary}`
}));

export const SheetTitle = styled.h2(({ theme }) => ({
    flex: '1 0 0',
    margin: 0,
    color: theme.foregrounds.primary,
    fontSize: 18,
    fontWeight: 700
}));

export const SheetCloseButton = styled.button(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: theme.touchTargets.min,
    height: theme.touchTargets.min,
    padding: 0,
    border: 'none',
    borderRadius: 4,
    background: 'none',
    color: theme.foregrounds.primary,
    cursor: 'pointer',

    // currentColor, so the icon follows the themed colour rather than the asset's fill attribute
    svg: {
        width: 24,
        height: 24,
        fill: 'currentColor'
    }
}));

export const SheetBody = styled.div({
    flex: '1 1 auto',
    overflowY: 'auto',
    padding: 16,
    // An auto minimum would let the content push past the sheet instead of scrolling inside it
    minHeight: 0
});

export const SheetFooter = styled.div(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    flexShrink: 0,
    padding: '12px 16px 16px',
    borderTop: `1px solid ${theme.borderColors.primary}`,
    backgroundColor: theme.backgrounds.primary
}));
