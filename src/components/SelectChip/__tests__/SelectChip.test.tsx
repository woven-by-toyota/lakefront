import { fireEvent } from '@testing-library/react';
import { renderWithTheme as render } from 'src/lib/testing';
import SelectChip from '../SelectChip';

const OPTIONS = [
    { label: 'All', value: 'all' },
    { label: 'West', value: 'west' }
];

const PROPS = {
    label: 'Region',
    value: 'all',
    options: OPTIONS,
    onChange: jest.fn()
};

beforeEach(() => jest.clearAllMocks());

describe('SelectChip', () => {
    it('reads as label and value, and names itself for a screen reader', () => {
        const { getByLabelText, getByText } = render(<SelectChip {...PROPS} />);

        expect(getByLabelText('Region')).toBeInTheDocument();
        expect(getByText('Region:')).toBeInTheDocument();
        expect(getByText('All')).toBeInTheDocument();
    });

    it('takes an ariaLabel override, for when the visible label is not unique', () => {
        const { getByLabelText } = render(
            <SelectChip
                {...PROPS}
                ariaLabel='region-dropdown-filter'
            />
        );

        expect(getByLabelText('region-dropdown-filter')).toBeInTheDocument();
    });

    it('opens on click and reports which option was picked', () => {
        const onChange = jest.fn();
        const { getByLabelText, getByText, queryByText } = render(
            <SelectChip
                {...PROPS}
                onChange={onChange}
            />
        );

        expect(queryByText('West')).not.toBeInTheDocument();

        fireEvent.click(getByLabelText('Region'));
        expect(getByText('West')).toBeInTheDocument();

        fireEvent.click(getByText('West'));
        expect(onChange).toHaveBeenCalledWith('west');
        expect(queryByText('West')).not.toBeInTheDocument();
    });

    it('closes on a click outside, which the popover does not do on its own', () => {
        const { getByLabelText, getByText, queryByText } = render(<SelectChip {...PROPS} />);

        fireEvent.click(getByLabelText('Region'));
        expect(getByText('West')).toBeInTheDocument();

        fireEvent.mouseDown(document.body);
        expect(queryByText('West')).not.toBeInTheDocument();
    });

    it('tracks open state for assistive tech', () => {
        const { getByLabelText } = render(<SelectChip {...PROPS} />);
        const chip = getByLabelText('Region');

        expect(chip).toHaveAttribute('aria-expanded', 'false');
        fireEvent.click(chip);
        expect(chip).toHaveAttribute('aria-expanded', 'true');
    });

    it('reports nothing to analytics, so the caller owns any reporting', () => {
        expect(SelectChip.toString()).not.toContain('track');
    });
});
