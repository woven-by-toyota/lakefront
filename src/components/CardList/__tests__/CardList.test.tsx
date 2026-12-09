import { fireEvent } from '@testing-library/react';
import { renderWithTheme as render } from 'src/lib/testing';
import theme from 'src/styles/theme';
import CardList from '../CardList';
import type { CardColumnLike, CardFieldLayout } from '../cardListUtil';

interface Row {
    id: string;
    name: string;
    type: string;
    owner: string;
    created: string;
}

const COLUMNS: CardColumnLike[] = [
    { id: 'name', accessorKey: 'name', header: 'Name' },
    { id: 'type', accessorKey: 'type', header: 'Type' },
    { id: 'owner', accessorKey: 'owner', header: 'Owner' },
    { id: 'created', accessorKey: 'created', header: 'Created' }
];

const LAYOUT: CardFieldLayout = {
    titleColumnId: 'name',
    chipColumnIds: ['type']
};

const DATA: Row[] = [
    { id: 'r1', name: 'Quarterly report', type: 'PDF', owner: 'Avery', created: 'May 3' },
    { id: 'r2', name: 'Annual summary', type: 'DOCX', owner: 'Blake', created: 'Jun 9' }
];

const PROPS = {
    columns: COLUMNS,
    data: DATA,
    layout: LAYOUT,
    getRowId: (row: Row) => row.id,
    columnLabel: (columnId: string) => columnId
};

// jsdom has no IntersectionObserver, which the infinite-scroll sentinel needs
const observe = jest.fn();
const disconnect = jest.fn();

beforeEach(() => {
    jest.clearAllMocks();

    window.IntersectionObserver = jest.fn(() => ({
        observe,
        disconnect,
        unobserve: jest.fn(),
        root: null,
        rootMargin: '',
        thresholds: [],
        takeRecords: () => []
    })) as unknown as typeof IntersectionObserver;
});

describe('CardList', () => {
    it('renders a card per row from the columns the layout places', () => {
        const { getByText } = render(<CardList {...PROPS} />);

        expect(getByText('Quarterly report')).toBeInTheDocument();
        expect(getByText('Annual summary')).toBeInTheDocument();
        expect(getByText('PDF')).toBeInTheDocument();
    });

    it('shows the no-data message instead of an empty list', () => {
        const { getByText, queryByRole } = render(
            <CardList
                {...PROPS}
                data={[]}
                noDataMessage='Nothing here'
            />
        );

        expect(getByText('Nothing here')).toBeInTheDocument();
        expect(queryByRole('list')).not.toBeInTheDocument();
    });

    it('reveals the columns the layout did not place, and hides them again', () => {
        const { getAllByText, getByText, queryByText } = render(<CardList {...PROPS} />);

        // owner and created have no slot, so they are what Show details reveals
        expect(queryByText('Avery')).not.toBeInTheDocument();

        fireEvent.click(getAllByText('Show details')[0]);
        expect(getByText('Avery')).toBeInTheDocument();
        expect(getByText('May 3')).toBeInTheDocument();
        // the other card is untouched
        expect(queryByText('Blake')).not.toBeInTheDocument();

        fireEvent.click(getAllByText('Hide details')[0]);
        expect(queryByText('Avery')).not.toBeInTheDocument();
    });

    it('reports every expand change, which is how a consumer tracks it', () => {
        const onExpandedChange = jest.fn();
        const { getAllByText } = render(
            <CardList
                {...PROPS}
                onExpandedChange={onExpandedChange}
            />
        );

        fireEvent.click(getAllByText('Show details')[0]);
        expect(onExpandedChange).toHaveBeenCalledWith('r1', true);

        fireEvent.click(getAllByText('Hide details')[0]);
        expect(onExpandedChange).toHaveBeenLastCalledWith('r1', false);
    });

    it('expands from a body tap when no row click handler is given, and reports that too', () => {
        const onExpandedChange = jest.fn();
        const { getByText } = render(
            <CardList
                {...PROPS}
                onExpandedChange={onExpandedChange}
            />
        );

        fireEvent.click(getByText('Quarterly report'));

        expect(onExpandedChange).toHaveBeenCalledWith('r1', true);
        expect(getByText('Avery')).toBeInTheDocument();
    });

    it('prefers the row click handler over expanding on a body tap', () => {
        const onRowClick = jest.fn();
        const { getByText, queryByText } = render(
            <CardList
                {...PROPS}
                onRowClick={onRowClick}
            />
        );

        fireEvent.click(getByText('Quarterly report'));

        expect(onRowClick).toHaveBeenCalledWith(DATA[0]);
        expect(queryByText('Avery')).not.toBeInTheDocument();
    });

    it('pins a collapse control only while a card is expanded, and reports the collapse', () => {
        const onCollapseAll = jest.fn();
        const { getAllByText, queryByText } = render(
            <CardList
                {...PROPS}
                onCollapseAll={onCollapseAll}
            />
        );

        expect(queryByText('Hide details')).not.toBeInTheDocument();

        fireEvent.click(getAllByText('Show details')[0]);
        // the card's own control plus the pinned one
        expect(getAllByText('Hide details')).toHaveLength(2);

        fireEvent.click(getAllByText('Hide details')[1]);
        expect(onCollapseAll).toHaveBeenCalledTimes(1);
        expect(queryByText('Avery')).not.toBeInTheDocument();
        expect(queryByText('Hide details')).not.toBeInTheDocument();
        // the pinned control collapsed both cards, not only the one that was open
        expect(getAllByText('Show details')).toHaveLength(2);
    });

    it('sits on the theme floating-action tier by default, and takes an override', () => {
        const { getAllByText, rerender } = render(<CardList {...PROPS} />);

        fireEvent.click(getAllByText('Show details')[0]);
        expect(getAllByText('Hide details')[1]).toHaveStyle({ zIndex: theme.zIndex.floatingAction });

        rerender(
            <CardList
                {...PROPS}
                defaultExpanded
                zIndex={42}
            />
        );
        expect(getAllByText('Hide details')[2]).toHaveStyle({ zIndex: 42 });
    });

    it('opens every card when the preset is the expanded one', () => {
        const { getByText } = render(
            <CardList
                {...PROPS}
                defaultExpanded
            />
        );

        expect(getByText('Avery')).toBeInTheDocument();
        expect(getByText('Blake')).toBeInTheDocument();
    });

    it('re-applies the preset default when the preset key changes', () => {
        const { getAllByText, getByText, queryByText, rerender } = render(
            <CardList
                {...PROPS}
                defaultExpanded
                presetKey='first'
            />
        );

        fireEvent.click(getAllByText('Hide details')[0]);
        expect(queryByText('Avery')).not.toBeInTheDocument();

        rerender(
            <CardList
                {...PROPS}
                defaultExpanded
                presetKey='second'
            />
        );
        expect(getByText('Avery')).toBeInTheDocument();
    });

    it('hides a column everywhere, including the expanded rows', () => {
        const { getAllByText, queryByText } = render(
            <CardList
                {...PROPS}
                isColumnVisible={(columnId) => columnId !== 'owner' && columnId !== 'type'}
            />
        );

        expect(queryByText('PDF')).not.toBeInTheDocument();

        fireEvent.click(getAllByText('Show details')[0]);
        expect(queryByText('Avery')).not.toBeInTheDocument();
        expect(queryByText('May 3')).toBeInTheDocument();
    });

    it('omits the details control when every column already has a slot', () => {
        const { queryByText } = render(
            <CardList
                {...PROPS}
                excludeColumnIds={['owner', 'created']}
            />
        );

        expect(queryByText('Show details')).not.toBeInTheDocument();
    });

    it('renders row actions behind a per-card trigger', () => {
        const onClick = jest.fn();
        const { getByLabelText, getByText } = render(
            <CardList
                {...PROPS}
                getRowActions={(row) => [{ key: 'open', label: `Open ${row.name}`, onClick }]}
            />
        );

        fireEvent.click(getByLabelText('actions for r1'));
        fireEvent.click(getByText('Open Quarterly report'));

        expect(onClick).toHaveBeenCalled();
    });

    it('toggles selection from the card body while the mode is active', () => {
        const onToggle = jest.fn();
        const { getByText, getByLabelText } = render(
            <CardList
                {...PROPS}
                selection={{
                    isActive: true,
                    isSelected: (rowId) => rowId === 'r1',
                    onToggle,
                    onEnterSelection: jest.fn()
                }}
            />
        );

        expect(getByLabelText('select r1')).toBeInTheDocument();

        fireEvent.click(getByText('Quarterly report'));
        expect(onToggle).toHaveBeenCalledWith('r1');
    });

    it('shows a loading row while more rows are on the way', () => {
        const { getByText } = render(
            <CardList
                {...PROPS}
                infiniteScroll={{ onLoadMore: jest.fn(), isLoading: true, hasMore: true }}
            />
        );

        expect(getByText('Loading more...')).toBeInTheDocument();
    });

    it('watches a sentinel for more rows, and stops watching once there are none', () => {
        const { rerender } = render(
            <CardList
                {...PROPS}
                infiniteScroll={{ onLoadMore: jest.fn(), isLoading: false, hasMore: true }}
            />
        );

        expect(observe).toHaveBeenCalled();

        rerender(
            <CardList
                {...PROPS}
                infiniteScroll={{ onLoadMore: jest.fn(), isLoading: false, hasMore: false }}
            />
        );
        expect(disconnect).toHaveBeenCalled();
    });

    it('reports nothing to analytics, so the caller owns any reporting', () => {
        // The library stays free of app wiring; the consumer uses onExpandedChange and onCollapseAll
        expect(CardList.toString()).not.toContain('track');
    });
});
