import type { FC, ReactNode } from 'react';
import type { Icon } from '../Button/buttonUtil';
import type { MenuItem } from '../ContextMenu/ContextMenu';
import MoreActionsButton from '../MoreActionsButton';
import SearchField from '../SearchField';
import { ToolbarContainer, ToolbarResultCount, ToolbarRow, ToolbarSpacer } from './listToolbarStyles';

export interface ListToolbarSearch {
    value: string;
    placeholder: string;
    onSearch(value: string): void;
}

export interface ListToolbarProps {
    /**
     * The search box for the list. Omit it to leave the row's leading space empty.
     */
    search?: ListToolbarSearch;
    /**
     * Rendered beside the search box, for a control such as a filter pane toggle.
     */
    filterControl?: ReactNode;
    /**
     * The actions that do not fit the row, offered in an overflow menu. When empty no menu is
     * rendered.
     */
    actions?: readonly MenuItem[];
    /**
     * The glyph for the overflow trigger, passed through to `MoreActionsButton`.
     */
    overflowTriggerIcon?: Icon;
    /**
     * The accessible name of the overflow trigger. This defaults to `more actions`.
     */
    overflowAriaLabel?: string;
    /**
     * Compact filter controls that stay visible because they change what the list shows. They sit
     * on a second row, which wraps.
     */
    presets?: ReactNode;
    /**
     * A count of what the list is showing, right-aligned on the second row.
     */
    resultCount?: ReactNode;
    /**
     * The classes to pass to the toolbar.
     */
    className?: string;
}

/**
 * ListToolbar Component
 *
 * The ListToolbar component lays out the controls above a list at narrow widths: the search box,
 * a filter control and an overflow menu on the first row, then compact filter controls and the
 * result count on a second row that wraps.
 *
 * It is separate from `RefreshToolbar` rather than a variant of it, because that one lays its
 * children out beside `rightComp` in a two-column grid whose minimum width a phone cannot meet,
 * and a toolbar's minimum width is inherited by whatever shares its column.
 */
const ListToolbar: FC<ListToolbarProps> = ({
    search,
    filterControl,
    actions = [],
    overflowTriggerIcon,
    overflowAriaLabel = 'more actions',
    presets,
    resultCount,
    className
}) => (
    <ToolbarContainer className={className}>
        <ToolbarRow>
            {search ? (
                <SearchField
                    value={search.value}
                    placeholder={search.placeholder}
                    onSearch={search.onSearch}
                />
            ) : (
                <ToolbarSpacer />
            )}
            {filterControl}
            {actions.length > 0 && (
                <MoreActionsButton
                    items={[...actions]}
                    ariaLabel={overflowAriaLabel}
                    triggerIcon={overflowTriggerIcon}
                />
            )}
        </ToolbarRow>
        {(presets || resultCount) && (
            <ToolbarRow>
                {presets}
                {resultCount && <ToolbarResultCount>{resultCount}</ToolbarResultCount>}
            </ToolbarRow>
        )}
    </ToolbarContainer>
);

export default ListToolbar;
