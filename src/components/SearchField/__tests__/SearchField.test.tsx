import { fireEvent } from '@testing-library/react';
import { renderWithTheme as render } from 'src/lib/testing';
import SearchField from '../SearchField';

const PROPS = {
    value: '',
    placeholder: 'Search vehicle id',
    onSearch: jest.fn()
};

beforeEach(() => jest.clearAllMocks());

describe('SearchField', () => {
    it('names the input by its placeholder, and by ariaLabel when given', () => {
        const { getByLabelText, rerender } = render(<SearchField {...PROPS} />);
        expect(getByLabelText('Search vehicle id')).toBeInTheDocument();

        rerender(
            <SearchField
                {...PROPS}
                ariaLabel='vehicle search'
            />
        );
        expect(getByLabelText('vehicle search')).toBeInTheDocument();
    });

    it('commits on enter and on blur, but not per keystroke', () => {
        const onSearch = jest.fn();
        const { getByLabelText } = render(
            <SearchField
                {...PROPS}
                onSearch={onSearch}
            />
        );
        const input = getByLabelText('Search vehicle id');

        fireEvent.change(input, { target: { value: 'a104' } });
        expect(onSearch).not.toHaveBeenCalled();

        fireEvent.keyDown(input, { key: 'Enter' });
        expect(onSearch).toHaveBeenCalledWith('a104');

        fireEvent.change(input, { target: { value: 'a105' } });
        fireEvent.blur(input);
        expect(onSearch).toHaveBeenLastCalledWith('a105');
    });

    it('takes a term committed elsewhere, so clearing a filter clears the field', () => {
        const { getByLabelText, rerender } = render(
            <SearchField
                {...PROPS}
                value='a104'
            />
        );
        expect(getByLabelText('Search vehicle id')).toHaveValue('a104');

        rerender(
            <SearchField
                {...PROPS}
                value=''
            />
        );
        expect(getByLabelText('Search vehicle id')).toHaveValue('');
    });

    it('keeps the input at the size that stops iOS zooming the page in', () => {
        const { getByLabelText } = render(<SearchField {...PROPS} />);

        expect(getByLabelText('Search vehicle id')).toHaveStyle({ fontSize: '16px' });
    });
});
