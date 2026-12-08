import DocBlock from '.storybook/DocBlock';
import styled from '@emotion/styled';
import type { Meta, StoryFn } from '@storybook/react-webpack5';
import { useState } from 'react';
import SelectionBarComponent, { type SelectionBarProps } from 'src/components/SelectionBar';

const Viewport = styled.div(({ theme }) => ({
    display: 'flex',
    flexDirection: 'column',
    width: 402,
    border: `1px solid ${theme.borderColors.primary}`,
    borderRadius: 8,
    overflow: 'hidden'
}));

const Row = styled.button<{ isSelected: boolean }>(({ theme, isSelected }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    width: 'auto',
    margin: '8px 8px 0',
    padding: 12,
    borderRadius: 8,
    border: `1px solid ${isSelected ? theme.foregrounds.hyperlink : theme.borderColors.primary}`,
    background: theme.backgrounds.primary,
    color: theme.foregrounds.primary,
    font: 'inherit',
    textAlign: 'left',
    cursor: 'pointer'
}));

const Spacer = styled.div({
    height: 88
});

const ROWS = ['Quarterly report', 'Annual summary', 'Audit log', 'Draft notes'];

export default {
    title: 'Lakefront/SelectionBar',
    component: SelectionBarComponent,
    parameters: {
        docs: {
            page: DocBlock
        }
    }
} as Meta;

const Template: StoryFn<SelectionBarProps> = (args) => {
    const [selected, setSelected] = useState<string[]>([ROWS[0]]);

    const toggle = (id: string) =>
        setSelected((current) => (current.includes(id) ? current.filter((row) => row !== id) : [...current, id]));

    return (
        <Viewport>
            <SelectionBarComponent
                {...args}
                selectedCount={selected.length}
                totalCount={ROWS.length}
                onSelectAll={() => setSelected([...ROWS])}
                onCancel={() => setSelected([])}
            />
            {ROWS.map((id) => (
                <Row
                    key={id}
                    type='button'
                    isSelected={selected.includes(id)}
                    onClick={() => toggle(id)}
                >
                    {`${selected.includes(id) ? '☑' : '☐'} ${id}`}
                </Row>
            ))}
            {/* The action bar is fixed to the viewport, so leave room for it below the last row */}
            <Spacer />
        </Viewport>
    );
};

export const SelectionBar = Template.bind({});

SelectionBar.args = {
    actions: [
        { key: 'edit', label: 'Edit', onClick: () => undefined, primary: true },
        { key: 'archive', label: 'Archive', onClick: () => undefined }
    ]
};

export const NoActions = Template.bind({});

NoActions.args = {
    actions: []
};
