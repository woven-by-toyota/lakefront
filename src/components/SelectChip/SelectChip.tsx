import { type FC, useEffect, useRef, useState } from 'react';
import SelectPopover from '../SelectPopover';
import { ReactComponent as ExpandMoreIcon } from './assets/expandMore.svg';
import { ChipLabel, ChipSelectedOption, ChipTrigger, ChipValue } from './selectChipStyles';

export interface SelectChipOption {
    /**
     * The text shown for the option, in the pill when selected and in the dropdown.
     */
    label: string;
    /**
     * The value handed back when the option is picked.
     */
    value: string;
}

export interface SelectChipProps {
    /**
     * The name of the control, shown before the value in the pill.
     */
    label: string;
    /**
     * The selected value. State is not managed here and must be maintained in the parent.
     */
    value: string;
    /**
     * The options to offer.
     */
    options: readonly SelectChipOption[];
    /**
     * Called with the value of the option that was picked.
     */
    onChange(value: string): void;
    /**
     * The accessible name of the pill. This defaults to `label`.
     */
    ariaLabel?: string;
    /**
     * A fixed width for the pill. Without one the pill resizes as the selection changes, which is
     * distracting on a toolbar; with one the value ellipsises instead.
     */
    width?: number;
    /**
     * When true the dropdown renders through a portal, so a scrolling container cannot clip it.
     */
    renderInPortal?: boolean;
    /**
     * The classes to pass to the pill.
     */
    className?: string;
}

/**
 * SelectChip Component
 *
 * The SelectChip component is a dropdown drawn as a pill reading `Label: Value`, for a filter
 * control that has to stay visible on a toolbar with no room for a labelled select. `Select` sets
 * a floor of roughly 250px, and on a narrow screen a toolbar's minimum width is inherited by
 * everything laid out beside it.
 *
 * The pill is shorter than the minimum touch target so it stays compact, and extends its own hit
 * area to compensate.
 */
const SelectChip: FC<SelectChipProps> = ({
    label,
    value,
    options,
    onChange,
    ariaLabel,
    width,
    renderInPortal = false,
    className
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const chipRef = useRef<HTMLDivElement>(null);
    const selected = options.find((option) => option.value === value);

    // The popover does not close itself, so a click anywhere else has to do it
    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const handleOutsideClick = (event: MouseEvent) => {
            if (chipRef.current && !chipRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, [isOpen]);

    return (
        <div ref={chipRef}>
            <SelectPopover
                visible={isOpen}
                renderInPortal={renderInPortal}
                // A chip sits at the edge of a toolbar, where a centered popover would be clipped
                align='start'
                options={options.map((option) => ({
                    key: option.value,
                    value: option.value,
                    name:
                        option.value === value ? <ChipSelectedOption>{option.label}</ChipSelectedOption> : option.label
                }))}
                handleClick={(picked) => {
                    setIsOpen(false);
                    onChange(String(picked));
                }}
            >
                <ChipTrigger
                    type='button'
                    aria-label={ariaLabel ?? label}
                    aria-haspopup='listbox'
                    aria-expanded={isOpen}
                    className={className}
                    fixedWidth={width}
                    onClick={() => setIsOpen(!isOpen)}
                >
                    <ChipLabel>{`${label}: `}</ChipLabel>
                    <ChipValue>{selected?.label ?? value}</ChipValue>
                    <ExpandMoreIcon />
                </ChipTrigger>
            </SelectPopover>
        </div>
    );
};

export default SelectChip;
