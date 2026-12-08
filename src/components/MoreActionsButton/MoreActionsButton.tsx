import { type FC, type MouseEvent, useEffect, useRef, useState } from 'react';
import { type MenuItem, PopoverContent, usePopover } from '../../index';
import Button from '../Button';
import type { Icon } from '../Button/buttonUtil';
import { StyledMenuItem, StyledSeparator } from '../ContextMenu/contextMenuStyles';
import { ReactComponent as MoreIcon } from './assets/more_horiz.svg';
import { ACTIONS_MENU_MIN_WIDTH, ACTIONS_MENU_OFFSET, ActionsMenuContainer } from './moreActionsButonStyles';

/**
 * A separator carries no identity of its own, so it borrows the key of the item above it. A leading
 * separator, or one following another separator, has no key to borrow and falls back to position.
 */
const separatorKey = (items: MenuItem[], index: number): string => {
    const previous = items[index - 1];

    return previous && !previous.isSeparator ? `${previous.key}-separator` : `separator-at-${index}`;
};

export interface MoreActionsButtonProps {
    /**
     * The action items to display in the menu. An item with `isSeparator` renders a divider
     * instead of a row.
     */
    items: MenuItem[];
    /**
     * The accessible name of the trigger. Set it to say what the menu acts on when a screen holds
     * more than one, for example `actions for row 3`, so each does not read as an unlabelled
     * `More actions`. This defaults to `More actions`.
     */
    ariaLabel?: string;
    /**
     * When true, a click on the trigger or on a menu item does not reach an ancestor. Set it when
     * the menu sits inside something that is itself clickable, such as a card or a table row, or
     * opening the menu will also trigger that ancestor.
     */
    stopPropagation?: boolean;
    /**
     * The glyph for the trigger, so a list row and a toolbar can share the menu with different
     * icons. This defaults to a horizontal ellipsis.
     */
    triggerIcon?: Icon;
    /**
     * The classes to pass to the trigger's container.
     */
    className?: string;
}

/**
 * MoreActionsButton Component
 *
 * The MoreActionsButton component renders a button that opens its items in a menu. It is the only
 * way a cramped toolbar or a list row can offer secondary actions on a touch screen, which has
 * neither hover nor a right click, so unlike `ContextMenu` it opens on a plain click.
 *
 * The menu renders in a portal, so a scrolling container does not clip it.
 */
const MoreActionsButton: FC<MoreActionsButtonProps> = ({
    items,
    ariaLabel = 'More actions',
    stopPropagation = false,
    triggerIcon,
    className
}) => {
    const [isVisible, setIsVisible] = useState(false);
    const [position, setPosition] = useState({ top: 0, left: 0 });
    const triggerRef = useRef<HTMLDivElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);

    const { portal } = usePopover({
        popoverContainer: triggerRef.current,
        renderInPortal: true
    });

    const handleButtonClick = (event: MouseEvent<HTMLButtonElement>) => {
        if (stopPropagation) {
            event.stopPropagation();
        }

        if (triggerRef.current) {
            const rect = triggerRef.current.getBoundingClientRect();
            // Below the button and aligned to its right edge, so the menu stays on screen when the
            // trigger sits at the end of a row
            setPosition({
                top: rect.bottom + window.scrollY + ACTIONS_MENU_OFFSET,
                left: rect.right + window.scrollX - ACTIONS_MENU_MIN_WIDTH
            });
        }

        setIsVisible(!isVisible);
    };

    const handleItemClick = (event: MouseEvent<HTMLDivElement>, onClick: () => void) => {
        if (stopPropagation) {
            event.stopPropagation();
        }

        onClick();
        setIsVisible(false);
    };

    useEffect(() => {
        const handleOutsideClick = (event: globalThis.MouseEvent) => {
            if (
                isVisible &&
                menuRef.current &&
                !menuRef.current.contains(event.target as Node) &&
                triggerRef.current &&
                !triggerRef.current.contains(event.target as Node)
            ) {
                setIsVisible(false);
            }
        };
        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, [isVisible]);

    return (
        <>
            <div
                ref={triggerRef}
                className={className}
                style={{ display: 'inline-block' }}
            >
                <Button
                    icon={triggerIcon ?? <MoreIcon />}
                    onClick={handleButtonClick}
                    aria-label={ariaLabel}
                    aria-haspopup='menu'
                    aria-expanded={isVisible}
                />
            </div>
            <PopoverContent
                portal={portal}
                deps={[items, isVisible, position]}
            >
                {isVisible && (
                    <ActionsMenuContainer
                        ref={menuRef}
                        top={position.top}
                        left={position.left}
                    >
                        {items.map((item, index) => {
                            if (item.isSeparator) {
                                return <StyledSeparator key={separatorKey(items, index)} />;
                            }
                            return (
                                <StyledMenuItem
                                    key={item.key}
                                    disabled={item.disabled ?? false}
                                    onClick={(event: MouseEvent<HTMLDivElement>) =>
                                        !item.disabled && handleItemClick(event, item.onClick)
                                    }
                                >
                                    {item.label}
                                </StyledMenuItem>
                            );
                        })}
                    </ActionsMenuContainer>
                )}
            </PopoverContent>
        </>
    );
};

export default MoreActionsButton;
