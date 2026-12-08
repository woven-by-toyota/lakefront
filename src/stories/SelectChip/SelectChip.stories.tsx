import DocBlock from '.storybook/DocBlock';
import styled from '@emotion/styled';
import type { Meta, StoryFn } from '@storybook/react-webpack5';
import { useState } from 'react';
import SelectChipComponent, { type SelectChipProps } from 'src/components/SelectChip';

const Row = styled.div({
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    // The popover is centered on the trigger, so leave room either side of it
    padding: '0 120px 180px'
});

const STATUSES = [
    { label: 'All', value: 'all' },
    { label: 'Active', value: 'active' },
    { label: 'Paused', value: 'paused' },
    { label: 'A very long status name', value: 'long' }
];

export default {
    title: 'Lakefront/SelectChip',
    component: SelectChipComponent,
    parameters: {
        docs: {
            page: DocBlock
        }
    }
} as Meta;

const Template: StoryFn<SelectChipProps> = (args) => {
    const [status, setStatus] = useState('all');

    return (
        <Row>
            <SelectChipComponent
                {...args}
                value={status}
                onChange={setStatus}
            />
        </Row>
    );
};

export const SelectChip = Template.bind({});

SelectChip.args = {
    label: 'Status',
    options: STATUSES
};

/** With a fixed width, so the pill does not resize as the selection changes. */
export const FixedWidth = Template.bind({});

FixedWidth.args = {
    label: 'Status',
    options: STATUSES,
    width: 170
};
