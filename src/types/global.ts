import type borders from '../styles/borders';
import type colors from '../styles/lakefrontColors';
import type touchTargets from '../styles/touchTargets';
import type zIndex from '../styles/zIndex';

/**
 * JSONObject is a wrapper for a generic JSON object structure.
 */
export interface JSONObject {
    [key: string]: any;
}

/**
 * This is the structure of a selectable option.
 */
export interface SelectOption<T> {
    label: string;
    value: T;
}

/**
 * This is the structure of Tabs.
 */
export interface TabDef {
    key: string;
    caption: string;
}

type ColorsType = typeof colors;
type BordersType = typeof borders;
type ZIndexType = typeof zIndex;
type TouchTargetsType = typeof touchTargets;

interface WidgetStyles {
    primary: string;
    dark: string;
    secondaryDark: string;
    light: string;
}

export interface LakefrontTheme {
    colors: ColorsType;
    borders: BordersType;
    zIndex: ZIndexType;
    touchTargets: TouchTargetsType;
    DARKEN_MOST: number;
    DARKEN_LEAST: number;
    textColors: {
        primary: string;
        secondary: string;
        h2: string;
        h4: string;
        error: string;
        disabled: string;
    };
    backgroundColors: {
        primary: string;
        secondary: string;
        third: string;
        fourth: string;
        fifth: string;
        primaryWidget: string;
        disabled: string;
    };
    borderColors: {
        primary: string;
        /**
         * A lighter rule than `primary`, for grouping content inside a section
         * without reading as a section boundary.
         */
        subtle: string;
        secondary: string;
        disabled: string;
        inverted: string;
        pronounced: string;
        alert: string;
        dark: string;
        warning: string;
    };
    buttonColors: {
        primary: string;
        secondary: string;
    };
    shadowColors: {
        boxShadow: string;
    };
    backgrounds: {
        primary: string;
        secondary: string;
        tertiary: string;
        table: {
            groupedRowPrimary: string;
            groupedRowSecondary: string;
        };
        widget: WidgetStyles;
        disabled: string;
        inverted: string;
        hover: string;
        tinted: string;
        error: string;
        warning: string;
        warningSubtle: string;
        warningTint: string;
        selected: string;
        errorsInverted: string;
    };
    foregrounds: {
        primary: string;
        secondary: string;
        error: string;
        alert: string;
        disabled: string;
        info: string;
        warning: string;
        warningPronounced: string;
        selected: string;
        inverted: string;
        success: string;
        paused: string;
        hyperlink: string;
        loading: string;
        tableHeading: string;
        widget: WidgetStyles;
    };
    lettering: {
        primary: {
            fontSize: number;
            fontFamily: string;
            fontWeight: number;
        };
        secondary: {
            fontSize: number;
            fontFamily: string;
            fontWeight: number;
        };
        h1: { fontSize: number; fontFamily: string; fontWeight: number };
        h2: { fontSize: number; fontFamily: string; fontWeight: number };
        h3: { fontSize: number; fontFamily: string; fontWeight: number };
        h4: { fontSize: number; fontFamily: string; fontWeight: number };
        h5: { fontSize: number; fontFamily: string; fontWeight: number };
        h6: { fontSize: number; fontFamily: string; fontWeight: number };
    };
}
