import {
    type CardColumnLike,
    type CardFieldLayout,
    getCardColumnId,
    getCardColumnLabel,
    getDetailColumnIds,
    hasCardValue,
    indexColumnsById,
    renderCardValue
} from '../cardListUtil';

const LAYOUT: CardFieldLayout = {
    titleColumnId: 'name',
    chipColumnIds: ['type'],
    secondaryColumnIds: ['size']
};

describe('getCardColumnId', () => {
    it('prefers an explicit id, then the accessor key, then an empty string', () => {
        expect(getCardColumnId({ id: 'chosen', accessorKey: 'ignored' })).toBe('chosen');
        expect(getCardColumnId({ accessorKey: 'owner.name' })).toBe('owner.name');
        expect(getCardColumnId({})).toBe('');
    });

    it('stringifies a non-string accessor key, which a table definition allows', () => {
        expect(getCardColumnId({ accessorKey: 7 })).toBe('7');
    });
});

describe('renderCardValue', () => {
    it('reads a dotted accessor key as a path', () => {
        const column: CardColumnLike = { accessorKey: 'owner.name' };

        expect(renderCardValue(column, { owner: { name: 'Avery' } })).toBe('Avery');
    });

    it('returns undefined rather than throwing when the path runs through a missing branch', () => {
        expect(renderCardValue({ accessorKey: 'owner.name' }, {})).toBeUndefined();
        expect(renderCardValue({ accessorKey: 'owner.name' }, { owner: null })).toBeUndefined();
    });

    it('calls the column cell with the value and the original row', () => {
        const cell = jest.fn((_context: { getValue: () => unknown }) => 'rendered');
        const row = { size: 4 };

        expect(renderCardValue({ accessorKey: 'size', cell }, row)).toBe('rendered');
        expect(cell).toHaveBeenCalledWith({ getValue: expect.any(Function), row: { original: row } });
        expect(cell.mock.calls[0]?.[0].getValue()).toBe(4);
    });

    it('prefers an accessor function over an accessor key', () => {
        const column: CardColumnLike = {
            accessorKey: 'size',
            accessorFn: (row: unknown) => `${(row as { size: number }).size}kb`
        };

        expect(renderCardValue(column, { size: 9 })).toBe('9kb');
    });

    it('lets meta.cardValue override the cell entirely', () => {
        const cell = jest.fn(() => 'from cell');
        const column: CardColumnLike = { accessorKey: 'size', cell, meta: { cardValue: () => 'from meta' } };

        expect(renderCardValue(column, { size: 1 })).toBe('from meta');
        expect(cell).not.toHaveBeenCalled();
    });
});

describe('hasCardValue', () => {
    it('is false for null, undefined and empty string, so an empty chip is dropped', () => {
        expect(hasCardValue({ accessorKey: 'size' }, { size: null })).toBe(false);
        expect(hasCardValue({ accessorKey: 'size' }, {})).toBe(false);
        expect(hasCardValue({ accessorKey: 'size' }, { size: '' })).toBe(false);
    });

    it('is true for a real value, including zero and false', () => {
        expect(hasCardValue({ accessorKey: 'size' }, { size: 0 })).toBe(true);
        expect(hasCardValue({ accessorKey: 'size' }, { size: false })).toBe(true);
    });

    it('is true whenever meta.cardValue is set, since it renders without an accessor', () => {
        expect(hasCardValue({ meta: { cardValue: () => 'x' } }, {})).toBe(true);
    });
});

describe('getCardColumnLabel', () => {
    const fallback = (columnId: string) => `fallback:${columnId}`;

    it('prefers meta.cardLabel, then a string header, then the fallback', () => {
        expect(getCardColumnLabel({ id: 'a', header: 'Header', meta: { cardLabel: 'Meta' } }, fallback)).toBe('Meta');
        expect(getCardColumnLabel({ id: 'a', header: 'Header' }, fallback)).toBe('Header');
        expect(getCardColumnLabel({ id: 'a' }, fallback)).toBe('fallback:a');
    });

    it('falls back when the header is an element rather than a string', () => {
        expect(getCardColumnLabel({ id: 'a', header: () => null }, fallback)).toBe('fallback:a');
    });
});

describe('getDetailColumnIds', () => {
    const columns: CardColumnLike[] = [
        { id: 'name' },
        { id: 'type' },
        { id: 'size' },
        { id: 'owner' },
        { id: 'created' },
        { id: 'select' },
        {}
    ];

    it('returns the visible columns the layout has no slot for', () => {
        expect(getDetailColumnIds(columns, LAYOUT, () => true)).toEqual(['owner', 'created', 'select']);
    });

    it('drops hidden columns, so hiding one removes it from the expanded rows too', () => {
        expect(getDetailColumnIds(columns, LAYOUT, (columnId) => columnId !== 'created')).toEqual(['owner', 'select']);
    });

    it('drops excluded columns, such as a table select-row column', () => {
        expect(getDetailColumnIds(columns, LAYOUT, () => true, ['select'])).toEqual(['owner', 'created']);
    });

    it('skips a column with no resolvable id', () => {
        expect(getDetailColumnIds(columns, LAYOUT, () => true)).not.toContain('');
    });
});

describe('indexColumnsById', () => {
    it('indexes by resolved id and skips a column with none', () => {
        const index = indexColumnsById([{ id: 'a' }, { accessorKey: 'b' }, {}]);

        expect([...index.keys()]).toEqual(['a', 'b']);
    });
});
