import { fireEvent } from '@testing-library/react';
import * as usePopoverUtil from 'src/lib/hooks/usePopover/usePopoverUtil';
import { renderWithTheme as render } from 'src/lib/testing';
import ListToolbar from '../ListToolbar';

// jsdom has no IntersectionObserver, which the overflow menu's portal needs
beforeEach(() => {
    jest.clearAllMocks();

    jest.spyOn(usePopoverUtil, 'createObserver').mockImplementation(
        () =>
            ({
                observe: jest.fn(),
                unobserve: jest.fn(),
                root: null,
                rootMargin: '0px 0px 0px 0px',
                thresholds: [],
                disconnect: () => null,
                takeRecords: () => [],
                scrollMargin: ''
            }) as IntersectionObserver
    );
});

describe('ListToolbar', () => {
    it('renders the search box when given one', () => {
        const onSearch = jest.fn();
        const { getByLabelText } = render(
            <ListToolbar search={{ value: '', placeholder: 'Search vehicle id', onSearch }} />
        );

        fireEvent.keyDown(getByLabelText('Search vehicle id'), { key: 'Enter' });
        expect(onSearch).toHaveBeenCalled();
    });

    it('offers the overflow menu only when there are actions', () => {
        const { queryByLabelText, rerender, getByLabelText, getByText } = render(<ListToolbar actions={[]} />);

        expect(queryByLabelText('more actions')).not.toBeInTheDocument();

        rerender(<ListToolbar actions={[{ key: 'a', label: 'Card config', onClick: jest.fn() }]} />);
        fireEvent.click(getByLabelText('more actions'));
        expect(getByText('Card config')).toBeInTheDocument();
    });

    it('takes an overflow label override', () => {
        const { getByLabelText } = render(
            <ListToolbar
                overflowAriaLabel='more vehicle actions'
                actions={[{ key: 'a', label: 'Refresh', onClick: jest.fn() }]}
            />
        );

        expect(getByLabelText('more vehicle actions')).toBeInTheDocument();
    });

    it('renders the second row only when there is something for it', () => {
        const { queryByText, rerender, getByText } = render(<ListToolbar />);

        expect(queryByText('1 - 6 of 203')).not.toBeInTheDocument();

        rerender(
            <ListToolbar
                presets={<span>Region: All</span>}
                resultCount='1 - 6 of 203'
            />
        );
        expect(getByText('Region: All')).toBeInTheDocument();
        expect(getByText('1 - 6 of 203')).toBeInTheDocument();
    });

    it('renders a filter control beside the search box', () => {
        const { getByLabelText } = render(
            <ListToolbar
                filterControl={
                    <button
                        type='button'
                        aria-label='Show filters'
                    />
                }
            />
        );

        expect(getByLabelText('Show filters')).toBeInTheDocument();
    });
});
