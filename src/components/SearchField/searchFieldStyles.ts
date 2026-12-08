import styled from '@emotion/styled';

/**
 * Smallest font size an input may use. iOS Safari zooms the page in when a focused field is under
 * 16px and never zooms back out, which leaves the layout overflowing and cut off.
 */
const NO_ZOOM_FONT_SIZE = 16;

export const SearchFieldContainer = styled.div(({ theme }) => ({
    display: 'flex',
    flex: '1 0 0',
    alignItems: 'center',
    gap: 8,
    boxSizing: 'border-box',
    height: theme.touchTargets.min,
    minWidth: 0,
    padding: '0 12px',
    borderRadius: 4,
    border: `1px solid ${theme.borderColors.pronounced}`,
    backgroundColor: theme.backgrounds.primary,

    // currentColor, so the glyph follows the themed colour rather than the asset's fill attribute
    svg: {
        flexShrink: 0,
        width: 20,
        height: 20,
        fill: 'currentColor',
        color: theme.foregrounds.loading
    }
}));

export const SearchFieldInput = styled.input(({ theme }) => ({
    flex: '1 1 auto',
    // An auto minimum would let a long value push the field past its container
    minWidth: 0,
    border: 'none',
    background: 'none',
    outline: 'none',
    color: theme.foregrounds.primary,
    font: 'inherit',
    fontSize: NO_ZOOM_FONT_SIZE,

    '&::placeholder': {
        color: theme.foregrounds.loading
    }
}));
