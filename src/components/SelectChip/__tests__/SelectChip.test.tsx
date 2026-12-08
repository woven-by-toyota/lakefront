import { fireEvent } from '@testing-library/react';
import { renderWithTheme as render } from 'src/lib/testing';
import SelectChip from '../SelectChip';

const OPTIONS = [
    { label: 'All', value: 'all' },
    { label: 'Active', value: 'active' }
];

const PROPS = {
    label: 'Status',
    value: 'all',
    options: OPTIONS,
    onChange: jest.fn()
};

beforeEach(() => jest.clearAllMocks());

describe('SelectChip', () => {
    it('reads as label and value, and names itself for a screen reader', () => {
        const { getByLabelText, getByText } = render(<SelectChip {...PROPS} />);

        expect(getByLabelText('Status')).toBeInTheDocument();
        expect(getByText('Status:')).toBeInTheDocument();
        expect(getByText('All')).toBeInTheDocument();
    });

    it('takes an ariaLabel override, for when the visible label is not unique', () => {
        const { getByLabelText } = render(
            <SelectChip
                {...PROPS}
                ariaLabel='status-dropdown-filter'
            />
        );

        expect(getByLabelText('status-dropdown-filter')).toBeInTheDocument();
    });

    it('opens on click and reports which option was picked', () => {
        const onChange = jest.fn();
        const { getByLabelText, getByText, queryByText } = render(
            <SelectChip
                {...PROPS}
                onChange={onChange}
            />
        );

        expect(queryByText('Active')).not.toBeInTheDocument();

        fireEvent.click(getByLabelText('Status'));
        expect(getByText('Active')).toBeInTheDocument();

        fireEvent.click(getByText('Active'));
        expect(onChange).toHaveBeenCalledWith('active');
        expect(queryByText('Active')).not.toBeInTheDocument();
    });

    it('closes on a click outside, which the popover does not do on its own', () => {
        const { getByLabelText, getByText, queryByText } = render(<SelectChip {...PROPS} />);

        fireEvent.click(getByLabelText('Status'));
        expect(getByText('Active')).toBeInTheDocument();

        fireEvent.mouseDown(document.body);
        expect(queryByText('Active')).not.toBeInTheDocument();
    });

    it('tracks open state for assistive tech', () => {
        const { getByLabelText } = render(<SelectChip {...PROPS} />);
        const chip = getByLabelText('Status');

        expect(chip).toHaveAttribute('aria-expanded', 'false');
        fireEvent.click(chip);
        expect(chip).toHaveAttribute('aria-expanded', 'true');
    });

    it('reports nothing to analytics, so the caller owns any reporting', () => {
        expect(SelectChip.toString()).not.toContain('track');
    });
});
