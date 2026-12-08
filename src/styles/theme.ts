import type { Theme } from '@emotion/react';
import borders from './borders';
import colors from './lakefrontColors';
import { lightenDarkenColor } from './stylesUtil';
import touchTargets from './touchTargets';
import zIndex from './zIndex';

const THEME: Theme = {
    colors,
    borders,
    zIndex,
    touchTargets,
    DARKEN_MOST: -40,
    DARKEN_LEAST: -10,
    textColors: {
        primary: colors.storm,
        secondary: colors.dolphin,
        h2: colors.cinder,
        h4: colors.storm,
        error: colors.saturatedRed,
        disabled: colors.mercury
    },
    backgroundColors: {
        primary: colors.white,
        secondary: colors.akoya,
        third: colors.akoya,
        fourth: colors.pavement,
        fifth: colors.pavement,
        primaryWidget: colors.gunpowder,
        disabled: colors.akoya
    },
    buttonColors: {
        primary: colors.akoya,
        secondary: colors.white
    },
    borderColors: {
        primary: colors.selago,
        subtle: colors.whisper,
        secondary: colors.storm,
        disabled: colors.akoya,
        inverted: colors.dolphin,
        pronounced: colors.mercury,
        alert: colors.watermelon,
        dark: colors.dolphin,
        warning: colors.mustard
    },
    shadowColors: {
        boxShadow: colors.pavement
    },
    backgrounds: {
        primary: colors.white,
        secondary: colors.akoya,
        tertiary: colors.akoya,
        table: {
            groupedRowPrimary: colors.white,
            groupedRowSecondary: colors.selago
        },
        widget: {
            primary: colors.gunpowder,
            dark: colors.storm,
            secondaryDark: colors.gunpowder,
            light: colors.white
        },
        disabled: colors.akoya,
        inverted: colors.storm,
        hover: colors.mercury,
        tinted: colors.akoya,
        error: colors.saturatedRed,
        warning: colors.saturatedOrange,
        warningSubtle: colors.cornsilk,
        warningTint: colors.wheat,
        selected: colors.zircon,
        errorsInverted: colors.white
    },
    foregrounds: {
        primary: colors.storm,
        secondary: colors.dolphin,
        error: colors.pomegranate,
        alert: colors.watermelon,
        disabled: colors.mercury,
        info: colors.akoya,
        warning: colors.goldenrod,
        warningPronounced: colors.cinnamon,
        selected: colors.mariner,
        inverted: colors.akoya,
        success: colors.forest,
        paused: colors.slate,
        hyperlink: colors.havelockBlue,
        loading: colors.pavement,
        tableHeading: colors.pavement,
        widget: {
            primary: colors.akoya,
            dark: colors.akoya,
            secondaryDark: colors.akoya,
            light: colors.storm
        }
    },
    lettering: {
        primary: {
            fontSize: 16,
            fontFamily: 'Arial, sans-serif',
            fontWeight: 400
        },
        secondary: {
            fontSize: 14,
            fontFamily: 'Arial, sans-serif',
            fontWeight: 400
        },
        h1: { fontSize: 32, fontFamily: 'Arial, sans-serif', fontWeight: 700 },
        h2: { fontSize: 28, fontFamily: 'Arial, sans-serif', fontWeight: 700 },
        h3: { fontSize: 24, fontFamily: 'Arial, sans-serif', fontWeight: 700 },
        h4: { fontSize: 20, fontFamily: 'Arial, sans-serif', fontWeight: 600 },
        h5: { fontSize: 18, fontFamily: 'Arial, sans-serif', fontWeight: 600 },
        h6: { fontSize: 16, fontFamily: 'Arial, sans-serif', fontWeight: 600 }
    }
};

export const DARK_THEME: Theme = {
    colors,
    borders,
    zIndex,
    touchTargets,
    DARKEN_MOST: -40,
    DARKEN_LEAST: -10,
    textColors: {
        primary: colors.akoya,
        secondary: colors.mercury,
        h2: colors.pavement,
        h4: colors.akoya,
        error: colors.saturatedRed,
        disabled: colors.mercury
    },
    backgroundColors: {
        primary: colors.gunpowder,
        secondary: colors.storm,
        third: colors.dolphin,
        fourth: colors.cinder,
        fifth: colors.dolphin,
        primaryWidget: colors.white,
        disabled: lightenDarkenColor(colors.white, -40)
    },
    buttonColors: {
        primary: colors.dolphin,
        secondary: colors.gunpowder
    },
    borderColors: {
        primary: colors.dolphin,
        subtle: lightenDarkenColor(colors.gunpowder, 20),
        secondary: colors.mercury,
        disabled: lightenDarkenColor(colors.white, -40),
        inverted: colors.selago,
        pronounced: colors.mercury,
        alert: colors.watermelon,
        dark: colors.dolphin,
        warning: colors.goldenrod
    },
    shadowColors: {
        boxShadow: `${colors.black}80`
    },
    backgrounds: {
        primary: colors.gunpowder,
        secondary: colors.storm,
        tertiary: colors.dolphin,
        table: {
            groupedRowPrimary: colors.gunpowder,
            groupedRowSecondary: colors.dolphin
        },
        widget: {
            primary: colors.white,
            dark: colors.storm,
            secondaryDark: colors.gunpowder,
            light: colors.white
        },
        disabled: lightenDarkenColor(colors.white, -40),
        inverted: colors.white,
        hover: lightenDarkenColor(colors.dolphin, 5),
        tinted: colors.gunpowder,
        error: colors.red,
        warning: colors.orange,
        warningSubtle: colors.deepOlive,
        warningTint: colors.bronzeOlive,
        selected: colors.tangaroa,
        errorsInverted: colors.gunpowder
    },
    foregrounds: {
        primary: colors.akoya,
        secondary: colors.mercury,
        error: colors.red,
        alert: colors.watermelon,
        disabled: colors.mercury,
        info: colors.akoya,
        warning: colors.saturatedOrange,
        warningPronounced: colors.gold,
        selected: colors.blue,
        inverted: colors.storm,
        success: colors.green,
        paused: colors.fog,
        hyperlink: colors.calmingBlue,
        loading: colors.akoya,
        tableHeading: colors.pavement,
        widget: {
            primary: colors.storm,
            dark: colors.akoya,
            secondaryDark: colors.akoya,
            light: colors.storm
        }
    },
    lettering: {
        primary: {
            fontSize: 16,
            fontFamily: 'Arial, sans-serif',
            fontWeight: 400
        },
        secondary: {
            fontSize: 14,
            fontFamily: 'Arial, sans-serif',
            fontWeight: 400
        },
        h1: { fontSize: 32, fontFamily: 'Arial, sans-serif', fontWeight: 700 },
        h2: { fontSize: 28, fontFamily: 'Arial, sans-serif', fontWeight: 700 },
        h3: { fontSize: 24, fontFamily: 'Arial, sans-serif', fontWeight: 700 },
        h4: { fontSize: 20, fontFamily: 'Arial, sans-serif', fontWeight: 600 },
        h5: { fontSize: 18, fontFamily: 'Arial, sans-serif', fontWeight: 600 },
        h6: { fontSize: 16, fontFamily: 'Arial, sans-serif', fontWeight: 600 }
    }
};

export default THEME;
