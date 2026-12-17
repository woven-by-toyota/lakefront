import { fireEvent, waitFor } from '@testing-library/react';
import * as usePopoverUtil from 'src/lib/hooks/usePopover/usePopoverUtil';
import { renderWithTheme as render } from 'src/lib/testing';
import theme from 'src/styles/theme';
import BottomSheet from '../BottomSheet';

const PROPS = {
    open: true,
    onClose: jest.fn(),
    title: 'Table settings'
};

// jsdom has no IntersectionObserver, which usePopover needs to place the portal
beforeEach(() => {
    jest.clearAllMocks();
    document.body.style.overflow = '';

    jest.spyOn(usePopoverUtil, 'createObserver').mockImplementation(
        () =>
            ({
                observe: jest.fn(),
                unobserve: jest.fn(),
                root: null,
                rootMargin: '0px 0px 0px 0px',
                thresholds: [],
                disconnect: () => null,
                takeRecords: () => [],
                scrollMargin: ''
            }) as IntersectionObserver
    );
});

describe('BottomSheet', () => {
    it('renders its title, body and footer', () => {
        const { getByText } = render(
            <BottomSheet
                {...PROPS}
                footer={<button type='button'>Save</button>}
            >
                <p>Sheet content</p>
            </BottomSheet>
        );

        expect(getByText('Table settings')).toBeInTheDocument();
        expect(getByText('Sheet content')).toBeInTheDocument();
        expect(getByText('Save')).toBeInTheDocument();
    });

    it('omits the footer when none is given', () => {
        const { queryByText } = render(<BottomSheet {...PROPS}>content</BottomSheet>);

        expect(queryByText('Save')).not.toBeInTheDocument();
    });

    it('calls onClose from the close control', () => {
        const onClose = jest.fn();
        const { getByLabelText } = render(
            <BottomSheet
                {...PROPS}
                onClose={onClose}
            >
                content
            </BottomSheet>
        );

        fireEvent.click(getByLabelText('Close'));
        expect(onClose).toHaveBeenCalled();
    });

    it('calls onClose on escape, but not while closed', () => {
        const onClose = jest.fn();
        const { rerender } = render(
            <BottomSheet
                {...PROPS}
                open={false}
                onClose={onClose}
            >
                content
            </BottomSheet>
        );

        fireEvent.keyDown(document, { key: 'Escape' });
        expect(onClose).not.toHaveBeenCalled();

        rerender(
            <BottomSheet
                {...PROPS}
                open
                onClose={onClose}
            >
                content
            </BottomSheet>
        );
        fireEvent.keyDown(document, { key: 'Escape' });
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('is absent while closed, and slides in once open', async () => {
        const { rerender } = render(
            <BottomSheet
                {...PROPS}
                open={false}
            >
                content
            </BottomSheet>
        );

        const surface = () => document.querySelector('[role="dialog"]');

        // closed keeps the sheet and its content out of the document entirely
        expect(surface()).not.toBeInTheDocument();
        expect(document.body.style.overflow).toBe('');

        rerender(<BottomSheet {...PROPS}>content</BottomSheet>);

        // it mounts at the closed transform, so the slide has something to animate from
        expect(surface()).toHaveStyle({ transform: 'translateY(100%)' });
        expect(document.body.style.overflow).toBe('hidden');

        // and settles open on the next frame
        await waitFor(() => expect(surface()).toHaveStyle({ transform: 'translateY(0)' }));
    });

    it('sits below the theme modal tier by default, and takes an override', () => {
        const { container, rerender } = render(<BottomSheet {...PROPS}>content</BottomSheet>);
        const backdrop = () => container.firstElementChild as HTMLElement;

        expect(backdrop()).toHaveStyle({ zIndex: theme.zIndex.modal - 1 });

        rerender(
            <BottomSheet
                {...PROPS}
                zIndex={42}
            >
                content
            </BottomSheet>
        );
        expect(backdrop()).toHaveStyle({ zIndex: 42 });
    });

    it('resizes from the handle, clamped so the sheet keeps its chrome', () => {
        render(<BottomSheet {...PROPS}>content</BottomSheet>);

        // The surface moves into the portal, so a node captured early goes stale. Query it live.
        const grabber = () => document.querySelector('[aria-label="Resize sheet"]') as HTMLElement;
        const surface = () => document.querySelector('[role="dialog"]') as HTMLElement;

        // jsdom does not implement PointerEvent, so fireEvent.pointerDown cannot carry clientY. A
        // MouseEvent of the same type does, and React's pointer listener still picks it up.
        const pointer = (type: string, clientY: number) =>
            fireEvent(grabber(), new MouseEvent(type, { bubbles: true, clientY }));

        grabber().setPointerCapture = jest.fn();
        Object.defineProperty(surface(), 'getBoundingClientRect', {
            value: () => ({ height: 400 }),
            configurable: true
        });

        // dragging up grows the sheet
        pointer('pointerdown', 500);
        pointer('pointermove', 400);
        expect(surface()).toHaveStyle({ height: '500px' });

        // and it will not shrink past the floor that keeps the header and footer usable
        pointer('pointermove', 5000);
        expect(surface()).toHaveStyle({ height: '220px' });

        pointer('pointerup', 5000);
        // once the drag ends, a stray move no longer resizes
        pointer('pointermove', 100);
        expect(surface()).toHaveStyle({ height: '220px' });
    });

    it('opens at initialHeight when given, and the handle still takes over from there', () => {
        render(
            <BottomSheet
                {...PROPS}
                initialHeight='90%'
            >
                content
            </BottomSheet>
        );

        const grabber = () => document.querySelector('[aria-label="Resize sheet"]') as HTMLElement;
        const surface = () => document.querySelector('[role="dialog"]') as HTMLElement;
        const pointer = (type: string, clientY: number) =>
            fireEvent(grabber(), new MouseEvent(type, { bubbles: true, clientY }));

        // the sheet opens at the height it was given rather than hugging its content
        expect(surface()).toHaveStyle({ height: '90%' });

        grabber().setPointerCapture = jest.fn();
        Object.defineProperty(surface(), 'getBoundingClientRect', {
            value: () => ({ height: 400 }),
            configurable: true
        });

        // and a drag replaces it, so the starting height does not pin the sheet
        pointer('pointerdown', 500);
        pointer('pointermove', 400);
        expect(surface()).toHaveStyle({ height: '500px' });
    });

    it('dismisses on release when dragged below the floor, and only when asked to', () => {
        const onClose = jest.fn();
        render(
            <BottomSheet
                {...PROPS}
                onClose={onClose}
                dismissOnDragDown
            >
                content
            </BottomSheet>
        );

        const grabber = () => document.querySelector('[aria-label="Resize sheet"]') as HTMLElement;
        const surface = () => document.querySelector('[role="dialog"]') as HTMLElement;
        const pointer = (type: string, clientY: number) =>
            fireEvent(grabber(), new MouseEvent(type, { bubbles: true, clientY }));

        grabber().setPointerCapture = jest.fn();
        Object.defineProperty(surface(), 'getBoundingClientRect', {
            value: () => ({ height: 400 }),
            configurable: true
        });

        // dragging past the floor does not close on its own, so the gesture can still be taken back
        pointer('pointerdown', 500);
        pointer('pointermove', 5000);
        expect(onClose).not.toHaveBeenCalled();

        // dragging back above the floor cancels the dismissal
        pointer('pointermove', 400);
        pointer('pointerup', 400);
        expect(onClose).not.toHaveBeenCalled();

        // and releasing below it dismisses
        pointer('pointerdown', 500);
        pointer('pointermove', 5000);
        pointer('pointerup', 5000);
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('renders a custom header in place of the title row, close button included', () => {
        const { getByText, queryByText, queryByLabelText } = render(
            <BottomSheet
                {...PROPS}
                header={<button type='button'>Cancel</button>}
            >
                content
            </BottomSheet>
        );

        expect(getByText('Cancel')).toBeInTheDocument();
        expect(queryByText('Table settings')).not.toBeInTheDocument();
        expect(queryByLabelText('Close')).not.toBeInTheDocument();
    });

    it('reports nothing to analytics, so the caller owns any reporting', () => {
        // The library stays free of app wiring; the consumer wraps onClose if it needs an event
        const source = BottomSheet.toString();

        expect(source).not.toContain('track');
    });
});
