import type { ReactNode } from 'react';

/**
 * The slice of a table column definition a card needs. Deliberately structural and loose so any
 * TanStack `ColumnDef` is assignable without the card list importing a table type.
 */
export interface CardColumnLike {
    readonly id?: string;
    /** Widened because a table column definition allows a number or symbol key. */
    readonly accessorKey?: string | number | symbol;
    readonly accessorFn?: unknown;
    readonly header?: unknown;
    readonly cell?: unknown;
    readonly meta?: unknown;
}

/**
 * Card-specific escape hatches, set on a column's `meta` alongside whatever else a consumer keeps
 * there.
 */
export interface CardColumnMeta {
    /** Overrides the rendered value when a column's `cell` needs more than the context cards supply. */
    cardValue?: (row: unknown) => ReactNode;
    /** Label for the expanded rows, for columns whose `header` is an element rather than a string. */
    cardLabel?: string;
}

/** A dotted `accessorKey` is only usable as a path when it is a string. */
const accessorKeyPath = (column: CardColumnLike): string | undefined =>
    typeof column.accessorKey === 'string' ? column.accessorKey : undefined;

/** Resolved the way a table resolves it: an explicit `id` wins, then `accessorKey`. */
export const getCardColumnId = (column: CardColumnLike): string =>
    column.id ?? (column.accessorKey != null ? String(column.accessorKey) : '');

const readMeta = (column: CardColumnLike): CardColumnMeta => (column.meta ?? {}) as CardColumnMeta;

/** Walks a possibly-dotted `accessorKey` such as `owner.short_name`. */
const readAccessorPath = (row: unknown, path: string): unknown =>
    path.split('.').reduce<unknown>((value, key) => {
        if (value == null || typeof value !== 'object') {
            return undefined;
        }
        return (value as Record<string, unknown>)[key];
    }, row);

const readAccessorValue = (column: CardColumnLike, row: unknown): unknown => {
    if (typeof column.accessorFn === 'function') {
        return (column.accessorFn as (row: unknown) => unknown)(row);
    }

    const path = accessorKeyPath(column);

    return path ? readAccessorPath(row, path) : undefined;
};

/**
 * Invokes the column's own `cell` renderer so a card field is never a second copy of the table's
 * formatting. Cards can only supply `getValue()` and `row.original`; a column needing the full cell
 * context should set `meta.cardValue`.
 */
export const renderCardValue = (column: CardColumnLike, row: unknown): ReactNode => {
    const { cardValue } = readMeta(column);

    if (cardValue) {
        return cardValue(row);
    }

    const value = readAccessorValue(column, row);

    if (typeof column.cell !== 'function') {
        return value as ReactNode;
    }

    return (column.cell as (context: unknown) => ReactNode)({
        getValue: () => value,
        row: { original: row }
    });
};

/**
 * Whether the row has a real value for this column. Used to drop empty chips, which otherwise
 * render as a bordered box around whatever placeholder the column's `cell` substitutes.
 */
export const hasCardValue = (column: CardColumnLike, row: unknown): boolean => {
    if (readMeta(column).cardValue) {
        return true;
    }

    const value = readAccessorValue(column, row);

    return value !== null && value !== undefined && value !== '';
};

/** Prefers `meta.cardLabel`, then a string `header`, then the caller's own lookup. */
export const getCardColumnLabel = (column: CardColumnLike, fallback: (columnId: string) => string): string => {
    const { cardLabel } = readMeta(column);

    if (cardLabel) {
        return cardLabel;
    }

    return typeof column.header === 'string' ? column.header : fallback(getCardColumnId(column));
};

/** Selection is a mode rather than an always-on checkbox column, which a card has no room for. */
export interface CardSelectionConfig {
    isActive: boolean;
    isSelected: (rowId: string) => boolean;
    onToggle: (rowId: string) => void;
    /** Called by a press and hold, to turn the mode on with that row already selected. */
    onEnterSelection: (rowId: string) => void;
}

/** Where a column is rendered inside a card. Every visible column not named here becomes a detail row. */
export interface CardFieldLayout {
    /** Rendered large at the top of the card. */
    titleColumnId: string;
    /** Rendered as small bordered chips on the meta row, in order. */
    chipColumnIds?: string[];
    /** Rendered as plain text on the meta row, after the chips. */
    metaColumnIds?: string[];
    /** Right-aligned on the meta row. */
    trailingColumnId?: string;
    /** Rendered on its own row, for a status indicator. */
    statusColumnId?: string;
    /** Full-width line below the status row, clamped to two lines. */
    captionColumnId?: string;
    /** Labelled mini-columns shown while collapsed. */
    secondaryColumnIds?: string[];
}

const layoutColumnIds = (layout: CardFieldLayout): string[] =>
    [
        layout.titleColumnId,
        layout.trailingColumnId,
        layout.statusColumnId,
        layout.captionColumnId,
        ...(layout.chipColumnIds ?? []),
        ...(layout.metaColumnIds ?? []),
        ...(layout.secondaryColumnIds ?? [])
    ].filter((id): id is string => Boolean(id));

/**
 * What Show details reveals: the visible columns the collapsed card has no slot for. Column
 * visibility governs the whole card, so hiding a column removes it from the expanded rows too
 * rather than only from the collapsed card.
 */
export const getDetailColumnIds = (
    columns: readonly CardColumnLike[],
    layout: CardFieldLayout,
    isColumnVisible: (columnId: string) => boolean,
    excludeColumnIds: readonly string[] = []
): string[] => {
    const placed = new Set(layoutColumnIds(layout));
    const excluded = new Set(excludeColumnIds);

    return columns
        .map(getCardColumnId)
        .filter((columnId) => Boolean(columnId) && !excluded.has(columnId))
        .filter((columnId) => isColumnVisible(columnId) && !placed.has(columnId));
};

/** Indexes columns by id so the card can look up a slot's column without rescanning. */
export const indexColumnsById = (columns: readonly CardColumnLike[]): Map<string, CardColumnLike> => {
    const index = new Map<string, CardColumnLike>();

    columns.forEach((column) => {
        const columnId = getCardColumnId(column);
        if (columnId) {
            index.set(columnId, column);
        }
    });

    return index;
};
