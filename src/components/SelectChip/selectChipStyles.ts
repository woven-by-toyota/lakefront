import styled from '@emotion/styled';

/** The pill's own height, deliberately under the touch floor so it stays compact on a toolbar. */
const CHIP_HEIGHT = 28;

export const ChipTrigger = styled.button<{
    fixedWidth?: number;
}>(({ theme, fixedWidth }) => ({
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    flexShrink: 0,
    boxSizing: 'border-box',
    width: fixedWidth ?? 'max-content',
    minHeight: CHIP_HEIGHT,
    padding: '6px 6px 6px 10px',
    borderRadius: 16,
    border: `1px solid ${theme.borderColors.pronounced}`,
    backgroundColor: theme.backgrounds.primary,
    font: 'inherit',
    cursor: 'pointer',

    /**
     * The pill is shorter than the minimum touch target by design, so the hit area is extended
     * past the visible pill rather than inflating the pill itself.
     */
    '&::before': {
        content: '""',
        position: 'absolute',
        top: `calc((100% - ${theme.touchTargets.min}px) / 2)`,
        right: 0,
        left: 0,
        height: theme.touchTargets.min
    },

    // currentColor, so the chevron follows the themed colour rather than the asset's fill
    svg: {
        flexShrink: 0,
        width: 14,
        height: 14,
        fill: 'currentColor',
        color: theme.foregrounds.secondary
    }
}));

export const ChipLabel = styled.span(({ theme }) => ({
    flexShrink: 0,
    color: theme.foregrounds.loading,
    fontSize: 12,
    whiteSpace: 'nowrap'
}));

export const ChipValue = styled.span(({ theme }) => ({
    /**
     * Shrinks only inside a fixed-width pill, where there is a definite width to ellipsise against.
     * In an auto-width pill `overflow: hidden` would set its flex minimum to zero and collapse it.
     */
    flex: '0 1 auto',
    minWidth: 0,
    overflow: 'hidden',
    color: theme.foregrounds.secondary,
    fontSize: 12,
    fontWeight: 600,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
}));

/** Marks the option matching the current value, which the popover does not do on its own. */
export const ChipSelectedOption = styled.span(({ theme }) => ({
    color: theme.foregrounds.hyperlink,
    fontWeight: 600
}));
