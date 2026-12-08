import { fireEvent } from '@testing-library/react';
import { renderWithTheme as render } from 'src/lib/testing';
import theme from 'src/styles/theme';
import SelectionBar, { type SelectionBarAction } from '../SelectionBar';

const ACTIONS: SelectionBarAction[] = [
    { key: 'edit', label: 'Edit', onClick: jest.fn(), primary: true },
    { key: 'archive', label: 'Archive', onClick: jest.fn() }
];

const PROPS = {
    selectedCount: 3,
    totalCount: 11,
    onCancel: jest.fn(),
    onSelectAll: jest.fn(),
    actions: ACTIONS
};

describe('SelectionBar', () => {
    it('shows the selected count and every action', () => {
        const { getByText } = render(<SelectionBar {...PROPS} />);

        expect(getByText('3 selected')).toBeInTheDocument();
        expect(getByText('Edit')).toBeInTheDocument();
        expect(getByText('Archive')).toBeInTheDocument();
    });

    it('calls onCancel from the cancel control', () => {
        const onCancel = jest.fn();
        const { getByLabelText } = render(
            <SelectionBar
                {...PROPS}
                onCancel={onCancel}
            />
        );

        fireEvent.click(getByLabelText('Cancel selection'));
        expect(onCancel).toHaveBeenCalled();
    });

    it('offers select all while rows remain, and calls it', () => {
        const onSelectAll = jest.fn();
        const { getByText } = render(
            <SelectionBar
                {...PROPS}
                onSelectAll={onSelectAll}
            />
        );

        fireEvent.click(getByText('Select all 11'));
        expect(onSelectAll).toHaveBeenCalled();
    });

    it('hides select all once every row is selected', () => {
        const { queryByText } = render(
            <SelectionBar
                {...PROPS}
                selectedCount={11}
            />
        );

        expect(queryByText('Select all 11')).not.toBeInTheDocument();
    });

    it('hides select all when no handler is given', () => {
        const { queryByText } = render(
            <SelectionBar
                {...PROPS}
                onSelectAll={undefined}
            />
        );

        expect(queryByText('Select all 11')).not.toBeInTheDocument();
    });

    it('calls an action and respects disabled', () => {
        const onClick = jest.fn();
        const onDisabledClick = jest.fn();
        const { getByText } = render(
            <SelectionBar
                {...PROPS}
                actions={[
                    { key: 'edit', label: 'Edit', onClick },
                    { key: 'archive', label: 'Archive', onClick: onDisabledClick, disabled: true }
                ]}
            />
        );

        fireEvent.click(getByText('Edit'));
        expect(onClick).toHaveBeenCalled();

        fireEvent.click(getByText('Archive'));
        expect(onDisabledClick).not.toHaveBeenCalled();
    });

    it('pins the action bar just below the theme modal tier by default', () => {
        const { getByText } = render(<SelectionBar {...PROPS} />);

        expect(getByText('Edit').parentElement).toHaveStyle({
            position: 'fixed',
            zIndex: theme.zIndex.modal - 1
        });
    });

    it('takes a zIndex override', () => {
        const { getByText } = render(
            <SelectionBar
                {...PROPS}
                zIndex={42}
            />
        );

        expect(getByText('Edit').parentElement).toHaveStyle({ zIndex: 42 });
    });

    it('renders no action bar when there are no actions', () => {
        const { getByText, queryByText } = render(
            <SelectionBar
                {...PROPS}
                actions={[]}
            />
        );

        expect(getByText('3 selected')).toBeInTheDocument();
        expect(queryByText('Edit')).not.toBeInTheDocument();
    });
});
