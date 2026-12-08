import DocBlock from '.storybook/DocBlock';
import styled from '@emotion/styled';
import type { Meta, StoryFn } from '@storybook/react-webpack5';
import { useState } from 'react';
import CardListComponent, {
    type CardColumnLike,
    type CardFieldLayout,
    type CardListProps
} from 'src/components/CardList';

interface Document {
    id: string;
    name: string;
    type: string;
    size: string;
    owner: string;
    status: string;
    updated: string;
    note: string;
    created: string;
    retention: string;
    location: string;
}

const StatusPill = styled.span<{ status: string }>(({ theme, status }) => ({
    display: 'inline-flex',
    alignItems: 'center',
    padding: '2px 10px',
    borderRadius: 10,
    fontSize: 12,
    fontWeight: 600,
    color: theme.foregrounds.inverted,
    background: status === 'Approved' ? theme.foregrounds.success : theme.foregrounds.warning
}));

const Viewport = styled.div(({ theme }) => ({
    maxWidth: 420,
    background: theme.backgrounds.secondary
}));

const DATA: Document[] = [
    {
        id: 'd1',
        name: 'Quarterly report',
        type: 'PDF',
        size: '2.4 MB',
        owner: 'Avery Chen',
        status: 'Approved',
        updated: '3 days ago',
        note: 'Signed off by finance and ready to circulate to the wider team.',
        created: '12 Feb 2026',
        retention: '7 years',
        location: 'eu-west-1'
    },
    {
        id: 'd2',
        name: 'Annual summary',
        type: 'DOCX',
        size: '840 KB',
        owner: 'Blake Osei',
        status: 'In review',
        updated: '6 hours ago',
        note: 'Second draft with the revised figures from the regional breakdown.',
        created: '3 Mar 2026',
        retention: '3 years',
        location: 'us-east-1'
    },
    {
        id: 'd3',
        name: 'Audit log',
        type: 'CSV',
        size: '12.1 MB',
        owner: 'Casey Dunn',
        status: 'Approved',
        updated: 'last month',
        note: 'Exported for the compliance review; keep until the next cycle closes.',
        created: '28 Nov 2025',
        retention: 'indefinite',
        location: 'eu-west-1'
    }
];

/** The same column definitions a table would be given, so the cards need no second renderer. */
const COLUMNS: CardColumnLike[] = [
    { id: 'name', accessorKey: 'name', header: 'Name' },
    { id: 'type', accessorKey: 'type', header: 'Type' },
    { id: 'size', accessorKey: 'size', header: 'Size' },
    {
        id: 'status',
        accessorKey: 'status',
        header: 'Status',
        cell: ({ getValue }: { getValue: () => string }) => <StatusPill status={getValue()}>{getValue()}</StatusPill>
    },
    { id: 'updated', accessorKey: 'updated', header: 'Last updated' },
    { id: 'note', accessorKey: 'note', header: 'Note' },
    { id: 'owner', accessorKey: 'owner', header: 'Owner' },
    // No slot in the layout below, so these are what Show details reveals
    { id: 'created', accessorKey: 'created', header: 'Created' },
    { id: 'retention', accessorKey: 'retention', header: 'Retention' },
    { id: 'location', accessorKey: 'location', header: 'Region' }
];

const LAYOUT: CardFieldLayout = {
    titleColumnId: 'name',
    chipColumnIds: ['type'],
    metaColumnIds: ['size'],
    trailingColumnId: 'updated',
    statusColumnId: 'status',
    captionColumnId: 'note',
    secondaryColumnIds: ['owner']
};

export default {
    title: 'Lakefront/CardList',
    component: CardListComponent,
    parameters: {
        docs: {
            page: DocBlock
        }
    }
} as Meta;

const Template: StoryFn<CardListProps<Document>> = (args) => (
    <Viewport>
        <CardListComponent {...args} />
    </Viewport>
);

export const CardList = Template.bind({});

CardList.args = {
    columns: COLUMNS,
    data: DATA,
    layout: LAYOUT,
    getRowId: (row: Document) => row.id,
    columnLabel: (columnId: string) => columnId
};

/**
 * `Show details` reveals every visible column the layout has no slot for. Expanding a card also
 * pins a collapse control to the viewport, since an expanded card can be taller than the screen.
 */
export const WithDetailsOpen = Template.bind({});

WithDetailsOpen.args = {
    ...CardList.args,
    defaultExpanded: true
};

/** `wide` folds the chips, meta and status onto the title row, for the widths where that fits. */
export const WideDensity = Template.bind({});

WideDensity.args = {
    ...CardList.args,
    density: 'wide'
};

const SelectionTemplate: StoryFn<CardListProps<Document>> = (args) => {
    const [isActive, setIsActive] = useState(false);
    const [selected, setSelected] = useState<string[]>([]);

    return (
        <Viewport>
            <CardListComponent
                {...args}
                selection={{
                    isActive,
                    isSelected: (rowId) => selected.includes(rowId),
                    onToggle: (rowId) =>
                        setSelected((current) =>
                            current.includes(rowId) ? current.filter((id) => id !== rowId) : [...current, rowId]
                        ),
                    onEnterSelection: (rowId) => {
                        setIsActive(true);
                        setSelected([rowId]);
                    }
                }}
            />
        </Viewport>
    );
};

/**
 * Selection is a mode rather than an always-on checkbox column, which a card has no room for.
 * Press and hold a card to turn it on with that card already selected.
 */
export const WithSelectionMode = SelectionTemplate.bind({});

WithSelectionMode.args = { ...CardList.args };

/** Any remaining per-row actions sit behind a trigger that does not also tap the card. */
export const WithRowActions = Template.bind({});

WithRowActions.args = {
    ...CardList.args,
    getRowActions: (row: Document) => [
        { key: 'open', label: 'Open', onClick: () => alert(`Opening ${row.name}`) },
        { isSeparator: true },
        { key: 'remove', label: 'Remove', onClick: () => alert(`Removing ${row.name}`) }
    ]
};
