import styled from '@emotion/styled';

/** Also the right-edge offset the trigger positions the menu by, so the two cannot drift apart. */
export const ACTIONS_MENU_MIN_WIDTH = 180;

/** Gap below the trigger, so the menu does not sit on top of the button that opened it. */
export const ACTIONS_MENU_OFFSET = 4;

interface ActionsMenuContainer {
    top: number;
    left: number;
}

export const ActionsMenuContainer = styled.div<ActionsMenuContainer>(({ theme, top, left }) => ({
    position: 'fixed',
    backgroundColor: theme.backgrounds.primary,
    border: `1px solid ${theme.borderColors.primary}`,
    borderRadius: 6,
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    minWidth: ACTIONS_MENU_MIN_WIDTH,
    top,
    left,
    color: theme.foregrounds.primary
}));
