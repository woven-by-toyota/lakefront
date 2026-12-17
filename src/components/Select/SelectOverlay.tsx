import { useTheme } from '@emotion/react';
import { type FC, useMemo, useState } from 'react';
import Select from 'react-select';
import AsyncSelect from 'react-select/async';
import type { SelectProps } from './Select';
import { getSelectOverlayStyles } from './selectStyles';

/**
 * The react-select half of `Select`, which draws the searchable overlay over the native element.
 *
 * `menuPlacement` defaults to `auto` here, so a select near the foot of a dialog, a sheet or the
 * viewport opens its menu above the control rather than off the bottom edge, where it could be
 * neither scrolled to nor tapped. It sits among the defaults rather than after `rest`, so a consumer
 * asking for a fixed placement still gets one.
 */
const SelectOverlay: FC<SelectProps> = ({
    isSearchable = false,
    disabled,
    id,
    options,
    onChange,
    value,
    multiValue: multiValueOverride,
    isMulti,
    multiDefaultValue = [],
    asyncConfig,
    styles,
    ...rest
}) => {
    const theme = useTheme();
    const [multiValues, setMultiValues] = useState(multiDefaultValue);

    const { currentValue, defaultValue, selectId } = useMemo(() => {
        const multiSelectValue = multiValueOverride || multiValues;
        return {
            currentValue: !isMulti
                ? options.find((option: { value: any }) => option.value === value)
                : multiSelectValue,
            defaultValue: options[0],
            selectId: id ? `select-overlay-${id}` : undefined
        };
    }, [options, value, multiValues, multiValueOverride]);

    const handleChange = (option: any) => {
        if (!isMulti) {
            const newValue = option?.value;
            onChange({
                target: { value: newValue },
                currentTarget: { value: newValue }
            });
        } else {
            const eventTargetValues = option.map((o: { value: any }) => o.value);
            onChange({
                target: { value: eventTargetValues },
                currentTarget: { value: eventTargetValues }
            });
            setMultiValues(option);
        }
    };

    const commonProps = {
        isDisabled: disabled,
        id: selectId,
        menuPlacement: 'auto' as const,
        defaultValue: defaultValue,
        value: currentValue,
        options: options,
        onChange: handleChange,
        styles: { ...getSelectOverlayStyles(theme), ...styles },
        theme: (defaultTheme: any) => ({
            ...defaultTheme,
            colors: {
                ...defaultTheme.colors,
                primary: theme.backgrounds.primary,
                primary25: theme.backgrounds.hover,
                neutral0: theme.backgrounds.primary,
                neutral80: theme.foregrounds.primary, // Main text color
                neutral20: theme.foregrounds.secondary, // Secondary text
                neutral10: theme.backgrounds.secondary // Chip background
            }
        }),
        isSearchable: isSearchable,
        isMulti: isMulti
    };

    /*
     * SelectProps extends react-select's Props without generic arguments, so they default to
     * Option = unknown while options is narrowed to SelectOption[]. value and onChange are therefore
     * typed against different option types and cannot agree. Parameterising SelectProps over the
     * option type is the real fix, but it changes a public signature, so it is tracked separately.
     */
    if (asyncConfig) {
        return (
            // @ts-expect-error see above: SelectProps leaves Option as unknown
            <AsyncSelect
                {...commonProps}
                {...asyncConfig}
            />
        );
    }

    return (
        // @ts-expect-error see above: SelectProps leaves Option as unknown
        <Select
            {...commonProps}
            {...rest}
        />
    );
};

export default SelectOverlay;
