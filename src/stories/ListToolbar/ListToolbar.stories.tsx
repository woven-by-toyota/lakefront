import DocBlock from '.storybook/DocBlock';
import styled from '@emotion/styled';
import type { Meta, StoryFn } from '@storybook/react-webpack5';
import { useState } from 'react';
import ListToolbar, { type ListToolbarProps } from 'src/components/ListToolbar';
import SelectChip from 'src/components/SelectChip';

const Phone = styled.div(({ theme }) => ({
    width: 402,
    paddingBottom: 220,
    border: `1px solid ${theme.borderColors.primary}`,
    borderRadius: 8,
    backgroundColor: theme.backgrounds.secondary
}));

const FilterToggle = styled.button(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: theme.touchTargets.min,
    height: theme.touchTargets.min,
    borderRadius: 4,
    border: `1px solid ${theme.borderColors.pronounced}`,
    backgroundColor: theme.backgrounds.primary,
    color: theme.foregrounds.primary,
    cursor: 'pointer'
}));

export default {
    title: 'Lakefront/ListToolbar',
    component: ListToolbar,
    parameters: {
        docs: {
            page: DocBlock
        }
    }
} as Meta;

const Template: StoryFn<ListToolbarProps> = (args) => {
    const [term, setTerm] = useState('');
    const [region, setRegion] = useState('all');

    return (
        <Phone>
            <ListToolbar
                {...args}
                search={{ value: term, placeholder: 'Search vehicle id', onSearch: setTerm }}
                filterControl={
                    <FilterToggle
                        type='button'
                        aria-label='Show filters'
                    >
                        ☰
                    </FilterToggle>
                }
                presets={
                    <SelectChip
                        label='Region'
                        value={region}
                        options={[
                            { label: 'All', value: 'all' },
                            { label: 'West', value: 'west' }
                        ]}
                        onChange={setRegion}
                    />
                }
            />
        </Phone>
    );
};

export const ListToolbarStory = Template.bind({});

ListToolbarStory.storyName = 'ListToolbar';
ListToolbarStory.args = {
    overflowAriaLabel: 'more vehicle actions',
    resultCount: '1 - 6 of 203',
    actions: [
        { key: 'create', label: 'Create Vehicle', onClick: () => alert('Creating!') },
        { key: 'config', label: 'Card config', onClick: () => alert('Configuring!') },
        { isSeparator: true },
        { key: 'refresh', label: 'Refresh', onClick: () => alert('Refreshing!') }
    ]
};
