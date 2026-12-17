import DocBlock from '.storybook/DocBlock';
import styled from '@emotion/styled';
import type { Meta, StoryFn } from '@storybook/react-webpack5';
import { useState } from 'react';
import BottomSheetComponent, { type BottomSheetProps } from 'src/components/BottomSheet';
import Button from 'src/components/Button/Button';

const Row = styled.label(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    minHeight: 44,
    color: theme.foregrounds.primary
}));

const Paragraph = styled.p(({ theme }) => ({
    margin: '0 0 12px',
    color: theme.foregrounds.secondary
}));

const CustomHeader = styled.div(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    padding: '8px 8px 8px 16px',
    borderBottom: `1px solid ${theme.borderColors.primary}`
}));

const CustomHeaderTitle = styled.h2(({ theme }) => ({
    flex: '1 0 0',
    margin: 0,
    textAlign: 'center',
    color: theme.foregrounds.primary,
    fontSize: 18,
    fontWeight: 700
}));

export default {
    title: 'Lakefront/BottomSheet',
    component: BottomSheetComponent,
    parameters: {
        docs: {
            page: DocBlock
        }
    }
} as Meta;

const COLUMNS = ['Name', 'Status', 'Owner', 'Created', 'Updated', 'Size', 'Type', 'Tags'];

const Template: StoryFn<BottomSheetProps> = (args) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <Button onClick={() => setIsOpen(true)}>Open the sheet</Button>
            <BottomSheetComponent
                {...args}
                open={isOpen}
                onClose={() => setIsOpen(false)}
            />
        </>
    );
};

export const BottomSheet = Template.bind({});

BottomSheet.args = {
    title: 'Table settings',
    children: (
        <>
            <Paragraph>Drag the handle at the top to make the sheet taller or shorter.</Paragraph>
            {COLUMNS.map((column) => (
                <Row key={column}>
                    <input
                        type='checkbox'
                        defaultChecked
                    />
                    {column}
                </Row>
            ))}
        </>
    )
};

/** With a pinned footer, which stays put while the body scrolls. */
export const WithFooter = Template.bind({});

WithFooter.args = {
    ...BottomSheet.args,
    footer: (
        <>
            <Button color='secondary'>Reset</Button>
            <Button>Save</Button>
        </>
    )
};

/** With a custom header, replacing the built-in title and close button entirely. */
export const WithCustomHeader = Template.bind({});

WithCustomHeader.args = {
    ...BottomSheet.args,
    header: (
        <CustomHeader>
            <Button color='secondary'>Cancel</Button>
            <CustomHeaderTitle>Table settings</CustomHeaderTitle>
            <Button>Save</Button>
        </CustomHeader>
    )
};
