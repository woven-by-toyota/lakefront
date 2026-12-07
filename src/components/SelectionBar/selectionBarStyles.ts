import styled from '@emotion/styled';
import { hexToRgb } from 'src/styles/stylesUtil';

/**
 * Smallest comfortable hit size on a touch screen, and the taller size used for the primary
 * actions. Applied here rather than taken from the theme, which carries no sizing tokens.
 */
const TOUCH_TARGET_MIN = 44;
const TOUCH_TARGET_DEFAULT = 48;

/** Tint strength for the header's background, over the selected colour. */
const HEADER_TINT_OPACITY = 0.12;

export const SelectionHeader = styled.div(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    minHeight: 52,
    margin: '8px 8px 0',
    padding: '0 12px 0 4px',
    borderRadius: 4,
    background: hexToRgb(theme.foregrounds.hyperlink, HEADER_TINT_OPACITY)
}));

export const SelectionCancelButton = styled.button(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: TOUCH_TARGET_MIN,
    height: TOUCH_TARGET_MIN,
    padding: 0,
    border: 'none',
    background: 'none',
    color: theme.foregrounds.primary,
    cursor: 'pointer',

    // currentColor, so the icon follows the button's themed colour rather than the fill attribute
    // the svg asset carries
    svg: {
        width: 24,
        height: 24,
        fill: 'currentColor'
    }
}));

export const SelectionCount = styled.span(({ theme }) => ({
    flex: '1 0 0',
    color: theme.foregrounds.primary,
    fontSize: 16,
    fontWeight: 700
}));

export const SelectionLinkButton = styled.button(({ theme }) => ({
    flexShrink: 0,
    width: 'max-content',
    minHeight: TOUCH_TARGET_MIN,
    padding: '0 4px',
    border: 'none',
    background: 'none',
    color: theme.foregrounds.hyperlink,
    font: 'inherit',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer'
}));

/** Pinned to the viewport so the actions stay in thumb reach however long the list is. */
export const SelectionActionBar = styled.div<{
    zIndex?: number;
}>(({ theme, zIndex }) => ({
    position: 'fixed',
    right: 0,
    bottom: 0,
    left: 0,
    // Just under a dialog, so an action's own modal covers the bar while the bar still floats over
    // the list and over anything at the popover tier.
    zIndex: zIndex ?? theme.zIndex.modal - 1,
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '12px 16px 16px',
    borderTop: `1px solid ${theme.borderColors.primary}`,
    background: theme.backgrounds.primary,
    // The theme's own shadow colour, which stays dark in both themes. An inverted background would
    // turn this into a white glow above the bar in dark mode.
    boxShadow: `0 -4px 16px ${theme.shadowColors.boxShadow}`
}));

export const SelectionActionButton = styled.button<{
    isPrimary: boolean;
}>(({ theme, isPrimary }) => ({
    flex: '1 1 0',
    width: 'auto',
    minHeight: TOUCH_TARGET_DEFAULT,
    padding: '0 16px',
    borderRadius: 4,
    border: isPrimary ? 'none' : `1px solid ${theme.foregrounds.hyperlink}`,
    background: isPrimary ? theme.foregrounds.hyperlink : theme.backgrounds.primary,
    color: isPrimary ? theme.backgrounds.primary : theme.foregrounds.hyperlink,
    font: 'inherit',
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer',

    '&:disabled': {
        opacity: 0.5,
        cursor: 'default'
    }
}));
