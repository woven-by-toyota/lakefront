import { type MouseEvent, type ReactNode, useMemo } from 'react';
import Checkbox from 'src/components/Checkbox';
import type { MenuItem } from 'src/components/ContextMenu/ContextMenu';
import MoreActionsButton from 'src/components/MoreActionsButton';
import useLongPress from 'src/lib/hooks/useLongPress';
import type { Icon } from '../Button/buttonUtil';
import { ReactComponent as ExpandLessIcon } from './assets/expandLess.svg';
import { ReactComponent as ExpandMoreIcon } from './assets/expandMore.svg';
import {
    type CardDensity,
    StyledCaption,
    StyledCard,
    StyledCardRow,
    StyledCardTitle,
    StyledCheckboxTarget,
    StyledDetailLabel,
    StyledDetailRow,
    StyledDetailRows,
    StyledDetailsToggle,
    StyledDetailValue,
    StyledFieldChip,
    StyledMetaText,
    StyledMiniField,
    StyledMiniFieldLabel,
    StyledMiniFieldValue,
    StyledSecondaryRow,
    StyledSpacer,
    StyledStatusSlot,
    StyledTrailingText
} from './cardListStyles';
import {
    type CardColumnLike,
    type CardFieldLayout,
    type CardSelectionConfig,
    getCardColumnLabel,
    hasCardValue,
    renderCardValue
} from './cardListUtil';

export interface RecordCardProps {
    row: unknown;
    rowId: string;
    columnsById: Map<string, CardColumnLike>;
    layout: CardFieldLayout;
    detailColumnIds: string[];
    columnLabel: (columnId: string) => string;
    density: CardDensity;
    isExpanded: boolean;
    onToggleExpanded: () => void;
    isColumnVisible: (columnId: string) => boolean;
    /** What tapping the card body does. Falls back to expanding when a list has no row action. */
    onPrimaryAction?: () => void;
    selection?: CardSelectionConfig;
    rowActions?: readonly MenuItem[];
    rowActionsTriggerIcon?: Icon;
}

/** Nested controls own their own taps, so a tap landing on one is not a tap on the card. */
const INTERACTIVE_SELECTOR = 'a, button, input, label, [role="button"], [role="menuitem"]';

const RecordCard = ({
    row,
    rowId,
    columnsById,
    layout,
    detailColumnIds,
    columnLabel,
    density,
    isExpanded,
    onToggleExpanded,
    isColumnVisible,
    onPrimaryAction,
    selection,
    rowActions,
    rowActionsTriggerIcon
}: RecordCardProps) => {
    const isSelected = Boolean(selection?.isActive && selection.isSelected(rowId));

    const { handlers, consumeSuppressedClick } = useLongPress({
        onLongPress: () => selection?.onEnterSelection(rowId),
        disabled: !selection || selection.isActive
    });

    const renderSlot = (columnId?: string): ReactNode => {
        if (!columnId || !isColumnVisible(columnId)) {
            return null;
        }

        const column = columnsById.get(columnId);

        return column ? renderCardValue(column, row) : null;
    };

    const visibleIds = (columnIds?: string[]): string[] =>
        (columnIds ?? []).filter((columnId) => isColumnVisible(columnId) && columnsById.has(columnId));

    // An empty chip would be a bordered box around the column's placeholder, so drop it entirely
    const chipIds = visibleIds(layout.chipColumnIds).filter((columnId) => {
        const column = columnsById.get(columnId);
        return column ? hasCardValue(column, row) : false;
    });
    const metaIds = visibleIds(layout.metaColumnIds);
    const secondaryIds = visibleIds(layout.secondaryColumnIds);

    const detailRows = useMemo(
        () =>
            detailColumnIds
                .map((columnId) => {
                    const column = columnsById.get(columnId);
                    return column
                        ? {
                              columnId,
                              label: getCardColumnLabel(column, columnLabel),
                              value: renderCardValue(column, row)
                          }
                        : null;
                })
                .filter((entry): entry is NonNullable<typeof entry> => entry !== null),
        [columnLabel, columnsById, detailColumnIds, row]
    );

    const handleClick = (event: MouseEvent) => {
        if (consumeSuppressedClick()) {
            return;
        }

        if ((event.target as HTMLElement).closest(INTERACTIVE_SELECTOR)) {
            return;
        }

        if (selection?.isActive) {
            selection.onToggle(rowId);
            return;
        }

        if (onPrimaryAction) {
            onPrimaryAction();
            return;
        }

        onToggleExpanded();
    };

    const title = renderSlot(layout.titleColumnId);
    const status = renderSlot(layout.statusColumnId);
    const trailing = renderSlot(layout.trailingColumnId);
    const caption = renderSlot(layout.captionColumnId);

    const identityContent = (
        <>
            {selection?.isActive && (
                <StyledCheckboxTarget>
                    <Checkbox
                        id={`${rowId}-card-checkbox`}
                        aria-label={`select ${rowId}`}
                        value={rowId}
                        checked={isSelected}
                        onChange={() => selection.onToggle(rowId)}
                    />
                </StyledCheckboxTarget>
            )}
            <StyledCardTitle>{title}</StyledCardTitle>
            {density === 'wide' && (
                <>
                    {chipIds.map((columnId) => (
                        <StyledFieldChip key={columnId}>{renderSlot(columnId)}</StyledFieldChip>
                    ))}
                    {metaIds.map((columnId) => (
                        <StyledMetaText key={columnId}>{renderSlot(columnId)}</StyledMetaText>
                    ))}
                    {status && <StyledStatusSlot density={density}>{status}</StyledStatusSlot>}
                    {trailing && <StyledTrailingText>{trailing}</StyledTrailingText>}
                </>
            )}
            <StyledSpacer />
            {rowActions && rowActions.length > 0 && (
                <MoreActionsButton
                    items={[...rowActions]}
                    ariaLabel={`actions for ${rowId}`}
                    stopPropagation
                    triggerIcon={rowActionsTriggerIcon}
                />
            )}
        </>
    );

    return (
        <StyledCard
            isSelected={isSelected}
            onClick={handleClick}
            {...handlers}
        >
            <StyledCardRow density={density}>{identityContent}</StyledCardRow>

            {density === 'narrow' && (chipIds.length > 0 || metaIds.length > 0 || trailing) && (
                <StyledCardRow>
                    {chipIds.map((columnId) => (
                        <StyledFieldChip key={columnId}>{renderSlot(columnId)}</StyledFieldChip>
                    ))}
                    {metaIds.map((columnId) => (
                        <StyledMetaText key={columnId}>{renderSlot(columnId)}</StyledMetaText>
                    ))}
                    <StyledSpacer />
                    {trailing && <StyledTrailingText>{trailing}</StyledTrailingText>}
                </StyledCardRow>
            )}

            {density === 'narrow' && status && (
                <StyledCardRow>
                    <StyledStatusSlot density={density}>{status}</StyledStatusSlot>
                </StyledCardRow>
            )}

            {secondaryIds.length > 0 && (
                <StyledSecondaryRow>
                    {secondaryIds.map((columnId) => {
                        const column = columnsById.get(columnId);

                        return (
                            <StyledMiniField key={columnId}>
                                <StyledMiniFieldLabel>
                                    {column ? getCardColumnLabel(column, columnLabel) : columnLabel(columnId)}
                                </StyledMiniFieldLabel>
                                <StyledMiniFieldValue>{renderSlot(columnId)}</StyledMiniFieldValue>
                            </StyledMiniField>
                        );
                    })}
                </StyledSecondaryRow>
            )}

            {caption && <StyledCaption>{caption}</StyledCaption>}

            {isExpanded && detailRows.length > 0 && (
                <StyledDetailRows>
                    {detailRows.map(({ columnId, label, value }) => (
                        <StyledDetailRow key={columnId}>
                            <StyledDetailLabel>{label}</StyledDetailLabel>
                            <StyledDetailValue>{value}</StyledDetailValue>
                        </StyledDetailRow>
                    ))}
                </StyledDetailRows>
            )}

            {detailRows.length > 0 && (
                <StyledDetailsToggle
                    type='button'
                    aria-expanded={isExpanded}
                    onClick={onToggleExpanded}
                >
                    {isExpanded ? 'Hide details' : 'Show details'}
                    {isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                </StyledDetailsToggle>
            )}
        </StyledCard>
    );
};

export default RecordCard;
