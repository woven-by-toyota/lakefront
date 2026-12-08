import { fireEvent } from '@testing-library/react';
import { renderWithTheme as render } from 'src/lib/testing';
import SearchField from '../SearchField';

const PROPS = {
    value: '',
    placeholder: 'Search by name',
    onSearch: jest.fn()
};

beforeEach(() => jest.clearAllMocks());

describe('SearchField', () => {
    it('names the input by its placeholder, and by ariaLabel when given', () => {
        const { getByLabelText, rerender } = render(<SearchField {...PROPS} />);
        expect(getByLabelText('Search by name')).toBeInTheDocument();

        rerender(
            <SearchField
                {...PROPS}
                ariaLabel='name search'
            />
        );
        expect(getByLabelText('name search')).toBeInTheDocument();
    });

    it('commits on enter and on blur, but not per keystroke', () => {
        const onSearch = jest.fn();
        const { getByLabelText } = render(
            <SearchField
                {...PROPS}
                onSearch={onSearch}
            />
        );
        const input = getByLabelText('Search by name');

        fireEvent.change(input, { target: { value: 'invoice' } });
        expect(onSearch).not.toHaveBeenCalled();

        fireEvent.keyDown(input, { key: 'Enter' });
        expect(onSearch).toHaveBeenCalledWith('invoice');

        fireEvent.change(input, { target: { value: 'receipt' } });
        fireEvent.blur(input);
        expect(onSearch).toHaveBeenLastCalledWith('receipt');
    });

    it('takes a term committed elsewhere, so clearing a filter clears the field', () => {
        const { getByLabelText, rerender } = render(
            <SearchField
                {...PROPS}
                value='invoice'
            />
        );
        expect(getByLabelText('Search by name')).toHaveValue('invoice');

        rerender(
            <SearchField
                {...PROPS}
                value=''
            />
        );
        expect(getByLabelText('Search by name')).toHaveValue('');
    });

    it('keeps the input at the size that stops iOS zooming the page in', () => {
        const { getByLabelText } = render(<SearchField {...PROPS} />);

        expect(getByLabelText('Search by name')).toHaveStyle({ fontSize: '16px' });
    });
});
