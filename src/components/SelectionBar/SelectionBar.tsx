import type { FC } from 'react';
import { ReactComponent as CloseIcon } from './assets/closeIcon.svg';
import {
    SelectionActionBar,
    SelectionActionButton,
    SelectionCancelButton,
    SelectionCount,
    SelectionHeader,
    SelectionLinkButton
} from './selectionBarStyles';

/**
 * Sits above the theme's popover tier and below its modal tier, so the action bar floats over the
 * list without covering a dialog opened from one of its actions.
 */
export const DEFAULT_SELECTION_BAR_Z_INDEX = 1150;

export interface SelectionBarAction {
    /**
     * This is a stable identity for the action, used as its React key.
     */
    key: string;
    /**
     * This is the text shown on the action's button.
     */
    label: string;
    /**
     * This is the action to run when the button is clicked.
     */
    onClick(): void;
    /**
     * When true, the button is shown but cannot be clicked.
     */
    disabled?: boolean;
    /**
     * When true, the button is filled rather than outlined. Use it for the one action a user is
     * most likely to want.
     */
    primary?: boolean;
}

export interface SelectionBarProps {
    /**
     * This is the number of rows currently selected, shown in the header.
     */
    selectedCount: number;
    /**
     * This is the total number of selectable rows, for the select-all affordance. When it is
     * omitted, or when every row is already selected, the affordance is hidden.
     */
    totalCount?: number;
    /**
     * This is the action to run when the select-all affordance is clicked. When it is omitted the
     * affordance is hidden.
     */
    onSelectAll?(): void;
    /**
     * This is the action to run when selection mode is cancelled.
     */
    onCancel(): void;
    /**
     * These are the actions to offer for the current selection. They render in a bar pinned to the
     * bottom of the viewport, within thumb reach. When the array is empty no bar is rendered.
     */
    actions: readonly SelectionBarAction[];
    /**
     * This is the stacking order of the pinned action bar. It defaults to a value between the
     * theme's popover and modal tiers.
     */
    zIndex?: number;
    /**
     * These are the classes that would be applied to the selection header.
     */
    className?: string;
}

/**
 * SelectionBar Component
 *
 * The SelectionBar component provides the header and the pinned action bar for a list in selection
 * mode. Bulk actions normally start from a checkbox column, but a narrow viewport has no room for
 * one, so selection becomes a mode instead: this header replaces the list's toolbar while the mode
 * is on, and the actions pin to the bottom of the viewport rather than staying in a toolbar a thumb
 * cannot reach.
 *
 * Selection state is not managed here. The count, the totals and every action are supplied by the
 * consumer, which also decides when to render the component at all.
 */
const SelectionBar: FC<SelectionBarProps> = ({
    selectedCount,
    totalCount,
    onSelectAll,
    onCancel,
    actions,
    zIndex = DEFAULT_SELECTION_BAR_Z_INDEX,
    className
}) => {
    const canSelectAll = Boolean(onSelectAll) && totalCount !== undefined && selectedCount < totalCount;

    return (
        <>
            <SelectionHeader className={className}>
                <SelectionCancelButton
                    type='button'
                    aria-label='Cancel selection'
                    onClick={onCancel}
                >
                    <CloseIcon />
                </SelectionCancelButton>
                <SelectionCount>{`${selectedCount} selected`}</SelectionCount>
                {canSelectAll && (
                    <SelectionLinkButton
                        type='button'
                        onClick={onSelectAll}
                    >
                        {`Select all ${totalCount}`}
                    </SelectionLinkButton>
                )}
            </SelectionHeader>
            {actions.length > 0 && (
                <SelectionActionBar zIndex={zIndex}>
                    {actions.map((action) => (
                        <SelectionActionButton
                            key={action.key}
                            type='button'
                            isPrimary={Boolean(action.primary)}
                            disabled={action.disabled}
                            onClick={action.onClick}
                        >
                            {action.label}
                        </SelectionActionButton>
                    ))}
                </SelectionActionBar>
            )}
        </>
    );
};

export default SelectionBar;
