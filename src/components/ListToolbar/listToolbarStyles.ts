import styled from '@emotion/styled';

export const ToolbarContainer = styled.div({
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    // An auto minimum would let the toolbar's own content set the width of whatever it sits beside
    minWidth: 0,
    padding: '12px 8px 4px'
});

export const ToolbarRow = styled.div({
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    minWidth: 0
});

/** Takes the search field's place when there is none, so the trailing controls stay right-aligned. */
export const ToolbarSpacer = styled.div({
    flex: '1 0 0',
    minWidth: 0
});

export const ToolbarResultCount = styled.div(({ theme }) => ({
    flexShrink: 0,
    // Right-aligns on whichever line it lands on once the row wraps
    marginLeft: 'auto',
    color: theme.foregrounds.loading,
    fontSize: 12,
    whiteSpace: 'nowrap'
}));
