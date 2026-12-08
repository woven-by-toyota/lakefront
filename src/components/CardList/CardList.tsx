import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import type { MenuItem } from 'src/components/ContextMenu/ContextMenu';
import Loading from 'src/components/Loading';
import theme from 'src/styles/theme';
import type { Icon } from '../Button/buttonUtil';
import { ReactComponent as ExpandLessIcon } from './assets/expandLess.svg';
import {
    type CardDensity,
    StyledCardList,
    StyledEmptyMessage,
    StyledLoadingMore,
    StyledPinnedDetailsToggle
} from './cardListStyles';
import {
    type CardColumnLike,
    type CardFieldLayout,
    type CardSelectionConfig,
    getDetailColumnIds,
    indexColumnsById
} from './cardListUtil';
import RecordCard from './RecordCard';

export interface CardListInfiniteScroll {
    onLoadMore: () => void;
    isLoading: boolean;
    hasMore: boolean;
}

export interface CardListProps<T> {
    /** The table's own column definitions, so card fields are not a second copy of its formatting. */
    columns: readonly CardColumnLike[];
    data: readonly T[];
    layout: CardFieldLayout;
    getRowId: (row: T) => string;
    /** Human label for a column id, for columns whose `header` is an element rather than a string. */
    columnLabel: (columnId: string) => string;
    /** Mirrors the table's column visibility, so a card shows exactly what the active preset turned on. */
    isColumnVisible?: (columnId: string) => boolean;
    /** Columns a card never renders, such as the table's select-row checkbox column. */
    excludeColumnIds?: readonly string[];
    /** True when the active preset is the expanded one, so cards open already showing every column. */
    defaultExpanded?: boolean;
    /**
     * Changing this drops the per-card expand state, so re-applying a preset opens or closes every
     * card again rather than leaving the ones the user toggled by hand where they were.
     */
    presetKey?: unknown;
    density?: CardDensity;
    /** Tapping a card's body. Without it the body expands the card instead. */
    onRowClick?: (row: T) => void;
    /**
     * Called whenever one card's details are shown or hidden, by its own control or by a body tap.
     * The expand state belongs to this component, so this is how a consumer observes the change.
     */
    onExpandedChange?: (rowId: string, isExpanded: boolean) => void;
    /** Called by the pinned control that collapses every expanded card at once. */
    onCollapseAll?: () => void;
    selection?: CardSelectionConfig;
    getRowActions?: (row: T) => readonly MenuItem[];
    /** The icon for a card's row-actions trigger, so the library carries no icon set of its own. */
    rowActionsTriggerIcon?: Icon;
    infiniteScroll?: CardListInfiniteScroll;
    noDataMessage?: ReactNode;
    /**
     * The stacking order of the pinned collapse control. It defaults to the theme's floating-action
     * tier; set it when the consuming application has its own fixed surface in that range.
     */
    zIndex?: number;
    className?: string;
}

const SENTINEL_ROOT_MARGIN = '240px';

const LOADING_SIZE = 18;

/**
 * CardList Component
 *
 * The CardList component renders table rows as cards, for the widths where a dense table cannot
 * fit. It is built from the same column definitions the table uses, so a column's formatting,
 * presets and visibility all carry over unchanged rather than needing a second renderer kept in
 * step by hand.
 *
 * `Show details` reveals every visible column the card's layout has not already placed, and the
 * collapse action is mirrored into a pinned button because an expanded card can be taller than the
 * viewport.
 */
const CardList = <T,>({
    columns,
    data,
    layout,
    getRowId,
    columnLabel,
    isColumnVisible,
    excludeColumnIds,
    defaultExpanded = false,
    presetKey,
    density = 'narrow',
    onRowClick,
    onExpandedChange,
    onCollapseAll,
    selection,
    getRowActions,
    rowActionsTriggerIcon,
    infiniteScroll,
    noDataMessage = 'No results found.',
    zIndex = theme.zIndex.floatingAction,
    className
}: CardListProps<T>) => {
    // Only rows the user has toggled away from the preset's default, so changing preset re-applies it
    const [expandedOverrides, setExpandedOverrides] = useState<Record<string, boolean>>({});
    const sentinelRef = useRef<HTMLDivElement | null>(null);

    const columnVisible = useMemo(() => isColumnVisible ?? (() => true), [isColumnVisible]);

    const columnsById = useMemo(() => indexColumnsById(columns), [columns]);

    const detailColumnIds = useMemo(
        () => getDetailColumnIds(columns, layout, columnVisible, excludeColumnIds),
        [columns, layout, columnVisible, excludeColumnIds]
    );

    // Drops overrides for rows that left the data, e.g. after a filter change or refetch
    useEffect(() => {
        setExpandedOverrides((current) => {
            const ids = Object.keys(current);

            if (ids.length === 0) {
                return current;
            }

            const present = new Set(data.map(getRowId));
            const kept = ids.filter((rowId) => present.has(rowId));

            return kept.length === ids.length
                ? current
                : Object.fromEntries(kept.map((rowId) => [rowId, current[rowId]]));
        });
    }, [data, getRowId]);

    // Applying a preset re-applies its expand state, so a hand-collapsed card opens with the rest
    // biome-ignore lint/correctness/useExhaustiveDependencies: presetKey is the signal to reset on, not a value the effect reads
    useEffect(() => {
        setExpandedOverrides((current) => (Object.keys(current).length === 0 ? current : {}));
    }, [presetKey]);

    const isRowExpanded = (rowId: string) => expandedOverrides[rowId] ?? defaultExpanded;

    const hasAnyExpanded = data.some((row) => isRowExpanded(getRowId(row)));

    const collapseAll = () => {
        onCollapseAll?.();
        setExpandedOverrides(Object.fromEntries(data.map((row) => [getRowId(row), false])));
    };

    const { onLoadMore, isLoading, hasMore } = infiniteScroll ?? {
        isLoading: false,
        hasMore: false,
        onLoadMore: undefined
    };

    useEffect(() => {
        const sentinel = sentinelRef.current;

        if (!sentinel || !onLoadMore || !hasMore || isLoading) {
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry?.isIntersecting) {
                    onLoadMore();
                }
            },
            { rootMargin: SENTINEL_ROOT_MARGIN }
        );

        observer.observe(sentinel);

        return () => observer.disconnect();
    }, [hasMore, isLoading, onLoadMore]);

    if (data.length === 0) {
        return <StyledEmptyMessage>{noDataMessage}</StyledEmptyMessage>;
    }

    return (
        <>
            <StyledCardList className={className}>
                {data.map((row) => {
                    const rowId = getRowId(row);

                    return (
                        <RecordCard
                            key={rowId}
                            row={row}
                            rowId={rowId}
                            columnsById={columnsById}
                            layout={layout}
                            detailColumnIds={detailColumnIds}
                            columnLabel={columnLabel}
                            density={density}
                            isExpanded={isRowExpanded(rowId)}
                            onToggleExpanded={() => {
                                onExpandedChange?.(rowId, !isRowExpanded(rowId));
                                setExpandedOverrides((current) => ({
                                    ...current,
                                    [rowId]: !(current[rowId] ?? defaultExpanded)
                                }));
                            }}
                            isColumnVisible={columnVisible}
                            onPrimaryAction={onRowClick ? () => onRowClick(row) : undefined}
                            selection={selection}
                            rowActions={getRowActions?.(row)}
                            rowActionsTriggerIcon={rowActionsTriggerIcon}
                        />
                    );
                })}
                {hasMore && <div ref={sentinelRef} />}
                {isLoading && (
                    <StyledLoadingMore>
                        <Loading
                            height={LOADING_SIZE}
                            width={LOADING_SIZE}
                        />
                        Loading more...
                    </StyledLoadingMore>
                )}
            </StyledCardList>
            {hasAnyExpanded && (
                <StyledPinnedDetailsToggle
                    type='button'
                    zIndex={zIndex}
                    onClick={collapseAll}
                >
                    Hide details
                    <ExpandLessIcon />
                </StyledPinnedDetailsToggle>
            )}
        </>
    );
};

export default CardList;
