import { type ChangeEvent, type FC, type KeyboardEvent, useEffect, useState } from 'react';
import { ReactComponent as SearchIcon } from './assets/searchIcon.svg';
import { SearchFieldContainer, SearchFieldInput } from './searchFieldStyles';

export interface SearchFieldProps {
    /**
     * The committed search term. The field keeps its own draft while typing and takes this value
     * whenever it changes, so a term cleared elsewhere clears the field too.
     */
    value: string;
    /**
     * The placeholder, which also names the field for a screen reader unless `ariaLabel` is given.
     */
    placeholder: string;
    /**
     * Called with the term on Enter and on blur, rather than on every keystroke, so a list is not
     * refetched per character.
     */
    onSearch(value: string): void;
    /**
     * The accessible name of the input. This defaults to the placeholder.
     */
    ariaLabel?: string;
    /**
     * The classes to pass to the field's container.
     */
    className?: string;
}

/**
 * SearchField Component
 *
 * The SearchField component is a single-line search box with a leading glyph, sized to the
 * minimum touch target. It commits on Enter and on blur rather than per keystroke.
 *
 * Unlike `TypeaheadSearch` it does not suggest results, and unlike a bare `Input` it carries the
 * search affordance, so it reads as a search box on a toolbar.
 */
const SearchField: FC<SearchFieldProps> = ({ value, placeholder, onSearch, ariaLabel, className }) => {
    const [draft, setDraft] = useState(value);

    useEffect(() => {
        setDraft(value);
    }, [value]);

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter') {
            onSearch(draft);
        }
    };

    return (
        <SearchFieldContainer className={className}>
            <SearchIcon />
            <SearchFieldInput
                type='search'
                value={draft}
                placeholder={placeholder}
                aria-label={ariaLabel ?? placeholder}
                onChange={(event: ChangeEvent<HTMLInputElement>) => setDraft(event.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={() => onSearch(draft)}
            />
        </SearchFieldContainer>
    );
};

export default SearchField;
