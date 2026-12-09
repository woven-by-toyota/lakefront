import styled from '@emotion/styled';

/** `wide` merges the identity, meta and status rows onto one line, which only fits from `sm` up. */
export type CardDensity = 'narrow' | 'wide';

/**
 * Slack around the status slot, so a fixed-width status pill whose label overflows its own border
 * holds neighbouring content off rather than butting against it.
 */
const STATUS_SLOT_WIDTH = 92;

const DETAIL_LABEL_WIDTH = 140;

/** Breathing room around the list. A consumer whose shell already pads can override via `className`. */
const LIST_PADDING = 8;

const ICON_SIZE = 18;

export const StyledCardList = styled.ul({
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    listStyle: 'none',
    margin: 0,
    padding: LIST_PADDING
});

export const StyledCard = styled.li<{
    isSelected: boolean;
}>(({ theme, isSelected }) => ({
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    padding: '12px 12px 2px 16px',
    borderRadius: 8,
    background: theme.backgrounds.primary,
    border: `1px solid ${isSelected ? theme.foregrounds.hyperlink : theme.borderColors.primary}`,
    // Thickens the selected border without resizing the box, so selecting a card never reflows the list
    boxShadow: isSelected ? `inset 0 0 0 1px ${theme.foregrounds.hyperlink}` : 'none'
}));

export const StyledCardRow = styled.div<{
    density?: CardDensity;
}>(({ density = 'narrow' }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: density === 'wide' ? 12 : 8,
    minWidth: 0
}));

export const StyledCardTitle = styled.div(({ theme }) => ({
    fontSize: 20,
    fontWeight: 700,
    lineHeight: 1.3,
    minWidth: 0,

    'a, a:visited': {
        color: theme.foregrounds.hyperlink,
        textDecoration: 'none'
    }
}));

export const StyledSpacer = styled.div({
    flex: '1 0 0',
    minWidth: 0
});

export const StyledFieldChip = styled.span(({ theme }) => ({
    display: 'inline-flex',
    alignItems: 'center',
    flexShrink: 0,
    padding: '2px 6px',
    borderRadius: 4,
    border: `1px solid ${theme.borderColors.pronounced}`,
    background: theme.backgrounds.primary,
    color: theme.foregrounds.secondary,
    fontSize: 11,
    fontWeight: 600,
    whiteSpace: 'nowrap'
}));

export const StyledMetaText = styled.span(({ theme }) => ({
    color: theme.foregrounds.secondary,
    fontSize: 13,
    whiteSpace: 'nowrap'
}));

export const StyledTrailingText = styled.span(({ theme }) => ({
    color: theme.foregrounds.loading,
    fontSize: 12,
    whiteSpace: 'nowrap',
    flexShrink: 0
}));

export const StyledStatusSlot = styled.div<{
    density: CardDensity;
}>(({ density }) => ({
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
    ...(density === 'wide' && {
        justifyContent: 'center',
        minWidth: STATUS_SLOT_WIDTH
    })
}));

export const StyledCaption = styled.div(({ theme }) => ({
    color: theme.foregrounds.secondary,
    fontSize: 12,
    lineHeight: '17px',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden'
}));

export const StyledSecondaryRow = styled.div({
    display: 'flex',
    flexWrap: 'wrap',
    gap: '10px 28px'
});

export const StyledMiniField = styled.div({
    display: 'flex',
    flexDirection: 'column',
    gap: 1,
    minWidth: 0
});

export const StyledMiniFieldLabel = styled.span(({ theme }) => ({
    color: theme.foregrounds.loading,
    fontSize: 10,
    whiteSpace: 'nowrap'
}));

export const StyledMiniFieldValue = styled.span(({ theme }) => ({
    color: theme.foregrounds.secondary,
    fontSize: 12,
    fontWeight: 600
}));

export const StyledDetailRows = styled.dl(({ theme }) => ({
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    margin: 0,
    paddingTop: 10,
    borderTop: `1px solid ${theme.borderColors.primary}`
}));

export const StyledDetailRow = styled.div({
    display: 'flex',
    alignItems: 'flex-start',
    gap: 12
});

export const StyledDetailLabel = styled.dt(({ theme }) => ({
    flex: `0 0 ${DETAIL_LABEL_WIDTH}px`,
    color: theme.foregrounds.loading,
    fontSize: 12
}));

export const StyledDetailValue = styled.dd(({ theme }) => ({
    flex: '1 1 auto',
    margin: 0,
    color: theme.foregrounds.secondary,
    fontSize: 12,
    fontWeight: 600,
    minWidth: 0
}));

/** Labelled rather than a bare caret, so the expand affordance reads as an action. */
export const StyledDetailsToggle = styled.button(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    width: '100%',
    height: theme.touchTargets.min,
    padding: 0,
    border: 'none',
    borderTop: `1px solid ${theme.borderColors.primary}`,
    background: 'none',
    color: theme.foregrounds.hyperlink,
    font: 'inherit',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',

    // currentColor, so the icon follows the themed colour rather than the asset's fill attribute
    svg: {
        width: ICON_SIZE,
        height: ICON_SIZE,
        fill: 'currentColor'
    }
}));

export const StyledCheckboxTarget = styled.div(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: theme.touchTargets.min,
    height: theme.touchTargets.min
}));

/**
 * An expanded card can be taller than the viewport, so the collapse action is also pinned where a
 * thumb can reach it rather than only at the card's own foot.
 */
export const StyledPinnedDetailsToggle = styled.button<{
    zIndex: number;
}>(({ theme, zIndex }) => ({
    position: 'fixed',
    right: 14,
    bottom: 20,
    zIndex,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    height: theme.touchTargets.standard,
    padding: '0 16px 0 18px',
    border: 'none',
    borderRadius: theme.touchTargets.standard / 2,
    background: theme.foregrounds.hyperlink,
    color: theme.backgrounds.primary,
    font: 'inherit',
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer',
    // The pill's height is fixed, so a wrapped label would be clipped rather than make it taller
    whiteSpace: 'nowrap',
    boxShadow: `0 6px 16px ${theme.shadowColors.boxShadow}`,

    svg: {
        width: ICON_SIZE,
        height: ICON_SIZE,
        fill: 'currentColor'
    }
}));

export const StyledEmptyMessage = styled.p(({ theme }) => ({
    margin: 0,
    padding: 24,
    textAlign: 'center',
    color: theme.foregrounds.loading
}));

export const StyledLoadingMore = styled.div(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 18,
    color: theme.foregrounds.loading,
    fontSize: 14
}));
