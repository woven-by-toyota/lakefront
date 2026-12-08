import styled from '@emotion/styled';
import type { Meta, StoryFn } from '@storybook/react-webpack5';
import MoreActionsButton, { type MoreActionsButtonProps } from 'src/components/MoreActionsButton';

const Row = styled.div(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    width: 320,
    padding: '12px 8px 12px 16px',
    borderRadius: 8,
    border: `1px solid ${theme.borderColors.primary}`,
    background: theme.backgrounds.primary,
    color: theme.foregrounds.primary,
    cursor: 'pointer'
}));

const VerticalEllipsis = () => (
    <svg
        width='24'
        height='24'
        viewBox='0 0 24 24'
        fill='currentColor'
    >
        <path d='M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z' />
    </svg>
);

export default {
    title: 'Lakefront/MoreActionsButton',
    component: MoreActionsButton,
    argTypes: {
        items: {
            control: 'object',
            description: 'The array of action items to display in the menu.'
        }
    }
} as Meta;

const Template: StoryFn<MoreActionsButtonProps> = (args) => (
    <div style={{ display: 'flex', justifyContent: 'center' }}>
        <MoreActionsButton {...args} />
    </div>
);

export const Default = Template.bind({});
Default.args = {
    items: [
        { key: 'view', label: 'View Details', onClick: () => alert('Viewing details!') },
        { key: 'edit', label: 'Edit Item', onClick: () => alert('Editing item!') },
        { isSeparator: true },
        { key: 'share', label: 'Share', onClick: () => alert('Sharing!') },
        { key: 'archive', label: 'Archive', onClick: () => alert('Archiving!'), disabled: true }
    ]
};

const InRowTemplate: StoryFn<MoreActionsButtonProps> = (args) => (
    <Row onClick={() => alert('The row was clicked')}>
        <span>Quarterly report</span>
        <MoreActionsButton {...args} />
    </Row>
);

/**
 * Inside a clickable row, where the menu needs an accessible name of its own and must not let the
 * click through to the row underneath.
 */
export const InAClickableRow = InRowTemplate.bind({});
InAClickableRow.args = {
    items: [
        { key: 'details', label: 'View details', onClick: () => alert('Viewing details!') },
        { key: 'remove', label: 'Remove', onClick: () => alert('Removing!') }
    ],
    ariaLabel: 'actions for Quarterly report',
    stopPropagation: true,
    triggerIcon: <VerticalEllipsis />
};
