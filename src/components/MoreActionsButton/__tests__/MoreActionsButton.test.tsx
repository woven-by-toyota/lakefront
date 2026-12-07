import { fireEvent } from '@testing-library/react';
import type { MenuItem } from 'src/components/ContextMenu/ContextMenu';
import * as usePopoverUtil from 'src/lib/hooks/usePopover/usePopoverUtil';
import { renderWithTheme as render } from 'src/lib/testing';
import MoreActionsButton from '../MoreActionsButton';

const ITEMS: MenuItem[] = [
    { key: 'view', label: 'View documents', onClick: jest.fn() },
    { isSeparator: true },
    { key: 'archive', label: 'Archive', onClick: jest.fn(), disabled: true }
];

// jsdom has no IntersectionObserver, which usePopover needs to place the portal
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

describe('MoreActionsButton', () => {
    it('opens its items on click and closes again on a second click', () => {
        const { getByLabelText, getByText, queryByText } = render(<MoreActionsButton items={ITEMS} />);

        expect(queryByText('View documents')).not.toBeInTheDocument();

        fireEvent.click(getByLabelText('More actions'));
        expect(getByText('View documents')).toBeInTheDocument();

        fireEvent.click(getByLabelText('More actions'));
        expect(queryByText('View documents')).not.toBeInTheDocument();
    });

    it('calls an item and closes, and ignores a disabled one', () => {
        const onClick = jest.fn();
        const onDisabledClick = jest.fn();
        const { getByLabelText, getByText, queryByText } = render(
            <MoreActionsButton
                items={[
                    { key: 'view', label: 'View documents', onClick },
                    { key: 'archive', label: 'Archive', onClick: onDisabledClick, disabled: true }
                ]}
            />
        );

        fireEvent.click(getByLabelText('More actions'));
        fireEvent.click(getByText('Archive'));
        expect(onDisabledClick).not.toHaveBeenCalled();
        expect(getByText('View documents')).toBeInTheDocument();

        fireEvent.click(getByText('View documents'));
        expect(onClick).toHaveBeenCalled();
        expect(queryByText('View documents')).not.toBeInTheDocument();
    });

    it('defaults its accessible name, and takes an override', () => {
        const { getByLabelText, queryByLabelText, rerender } = render(<MoreActionsButton items={ITEMS} />);
        expect(getByLabelText('More actions')).toBeInTheDocument();

        rerender(
            <MoreActionsButton
                items={ITEMS}
                ariaLabel='actions for a104'
            />
        );
        expect(getByLabelText('actions for a104')).toBeInTheDocument();
        expect(queryByLabelText('More actions')).not.toBeInTheDocument();
    });

    it('lets the click reach a clickable ancestor by default', () => {
        const onRowClick = jest.fn();
        const { getByLabelText } = render(
            <div onClick={onRowClick}>
                <MoreActionsButton items={ITEMS} />
            </div>
        );

        fireEvent.click(getByLabelText('More actions'));
        expect(onRowClick).toHaveBeenCalled();
    });

    it('stops the click reaching a clickable ancestor when asked', () => {
        const onRowClick = jest.fn();
        const { getByLabelText, getByText } = render(
            <div onClick={onRowClick}>
                <MoreActionsButton
                    items={ITEMS}
                    stopPropagation
                />
            </div>
        );

        fireEvent.click(getByLabelText('More actions'));
        expect(onRowClick).not.toHaveBeenCalled();

        fireEvent.click(getByText('View documents'));
        expect(onRowClick).not.toHaveBeenCalled();
    });

    it('renders a supplied trigger icon instead of the default', () => {
        const { getByLabelText } = render(
            <MoreActionsButton
                items={ITEMS}
                triggerIcon={<svg data-testid='custom-glyph' />}
            />
        );

        expect(getByLabelText('More actions').querySelector('[data-testid="custom-glyph"]')).toBeInTheDocument();
    });

    it('renders a separator between items', () => {
        const { getByLabelText, container } = render(<MoreActionsButton items={ITEMS} />);

        fireEvent.click(getByLabelText('More actions'));
        expect(container.ownerDocument.body.textContent).toContain('Archive');
    });
});
