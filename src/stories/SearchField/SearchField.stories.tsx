import DocBlock from '.storybook/DocBlock';
import styled from '@emotion/styled';
import type { Meta, StoryFn } from '@storybook/react-webpack5';
import { useState } from 'react';
import SearchFieldComponent, { type SearchFieldProps } from 'src/components/SearchField';

const Row = styled.div({
    display: 'flex',
    width: 360
});

const Committed = styled.p(({ theme }) => ({
    width: 360,
    color: theme.foregrounds.secondary
}));

export default {
    title: 'Lakefront/SearchField',
    component: SearchFieldComponent,
    parameters: {
        docs: {
            page: DocBlock
        }
    }
} as Meta;

const Template: StoryFn<SearchFieldProps> = (args) => {
    const [term, setTerm] = useState('');

    return (
        <>
            <Row>
                <SearchFieldComponent
                    {...args}
                    value={term}
                    onSearch={setTerm}
                />
            </Row>
            <Committed>{term ? `Searched for "${term}"` : 'Press enter or click away to search.'}</Committed>
        </>
    );
};

export const SearchField = Template.bind({});

SearchField.args = {
    placeholder: 'Search vehicle id'
};
