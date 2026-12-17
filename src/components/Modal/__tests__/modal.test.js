import { fireEvent } from '@testing-library/react';
import React from 'react';
import { renderWithTheme as render } from 'src/lib/testing';
import Modal, { CANCEL_BUTTON_TEXT } from '../Modal';

const MODAL_PROPS = {
    headerText: 'Small Basic Modal',
    subHeaderText: 'Created with simplicity in mind.',
    isCloseIconVisible: true,
    dialogWidth: 'xs',
    renderInPortal: false
};

describe('Modal', () => {
    describe('rendering modal', () => {
        it('hides modal when isOpen is false', () => {
            const MODAL_TEXT = 'modalText';
            const { queryByText } = render(
                <Modal
                    {...MODAL_PROPS}
                    handleClose={() => null}
                    isOpen={false}
                >
                    <div>{MODAL_TEXT}</div>
                </Modal>
            );

            expect(queryByText(MODAL_TEXT)).not.toBeInTheDocument();
        });

        it('renders correctly', () => {
            const MODAL_TEXT = 'modalText';
            const { queryByText } = render(
                <Modal
                    {...MODAL_PROPS}
                    handleClose={() => null}
                    isOpen
                >
                    <div>{MODAL_TEXT}</div>
                </Modal>
            );

            expect(queryByText(MODAL_TEXT)).toBeInTheDocument();
        });
    });

    describe('rendering child text', () => {
        it('renders no cancel button text when action button undefined', () => {
            const { queryByText } = render(
                <Modal isOpen>
                    <div>modalText</div>
                </Modal>
            );

            expect(queryByText(CANCEL_BUTTON_TEXT)).not.toBeInTheDocument();
        });

        it('renders default cancel button text when action button provided', () => {
            const { queryByText } = render(
                <Modal
                    isOpen
                    actionButton={<div>action</div>}
                >
                    <div>modalText</div>
                </Modal>
            );

            expect(queryByText(CANCEL_BUTTON_TEXT)).toBeInTheDocument();
        });

        it('renders with the correct header and subheader text when provided', () => {
            const { queryByText } = render(
                <Modal
                    isOpen
                    {...MODAL_PROPS}
                >
                    <div>modalText</div>
                </Modal>
            );

            expect(queryByText(MODAL_PROPS.headerText)).toBeInTheDocument();
            expect(queryByText(MODAL_PROPS.subHeaderText)).toBeInTheDocument();
        });
    });

    describe('rendering child components', () => {
        it('renders action button', () => {
            const ACTION_BUTTON_TEXT = 'actionButtonText';
            const { queryByText } = render(
                <Modal
                    isOpen
                    actionButton={<div>{ACTION_BUTTON_TEXT}</div>}
                >
                    <div>modalText</div>
                </Modal>
            );

            expect(queryByText(ACTION_BUTTON_TEXT)).toBeInTheDocument();
        });

        it('hides dividers by default', () => {
            const { container } = render(
                <Modal isOpen>
                    <div>modalText</div>
                </Modal>
            );

            expect(container.querySelectorAll('div.dialogDivider')).toHaveLength(0);
        });

        it('renders dividers when requested', () => {
            const { container } = render(
                <Modal
                    isOpen
                    showTopDivider
                    showBottomDivider
                >
                    <div>modalText</div>
                </Modal>
            );

            expect(container.querySelectorAll('div.dialogDivider')).toHaveLength(2);
        });

        it('displays close icon by default', () => {
            const { container } = render(
                <Modal isOpen>
                    <div>modalText</div>
                </Modal>
            );

            expect(container.querySelector('button[aria-label="Close"]')).toBeInTheDocument();
        });

        it('hides close icon when isCloseIconVisible is false', () => {
            const { container } = render(
                <Modal
                    isOpen
                    isCloseIconVisible={false}
                >
                    <div>modalText</div>
                </Modal>
            );

            expect(container.querySelector('button[aria-label="Close"]')).not.toBeInTheDocument();
        });
    });

    describe('dialog width', () => {
        const maxWidthRule = () => {
            for (const sheet of document.styleSheets) {
                for (const rule of sheet.cssRules) {
                    if (rule.cssText?.includes('max-width')) {
                        return rule.cssText;
                    }
                }
            }
            return undefined;
        };

        it.each(['xs', 'sm', 'md', 'lg', 'xl'])(
            'floors dialogWidth %s so it stays usable on a narrow viewport',
            (dialogWidth) => {
                render(
                    <Modal
                        isOpen
                        dialogWidth={dialogWidth}
                    >
                        <div>modalText</div>
                    </Modal>
                );

                expect(maxWidthRule()).toMatch(/max-width: max\(\d+%, min\(343px, calc\(100vw - 32px\)\)\)/);
            }
        );
    });

    describe('dialog content height', () => {
        const dialogContentRule = ({ getByText }) => {
            const contentClass = getByText('modalText')
                .parentElement.className.split(' ')
                .find((name) => name.startsWith('css-'));

            return Array.from(document.styleSheets)
                .flatMap((sheet) => Array.from(sheet.cssRules))
                .map((rule) => rule.cssText)
                .find((cssText) => cssText?.startsWith(`.${contentClass} `));
        };

        it('caps the scrollable content height relative to viewport height by default', () => {
            const rendered = render(
                <Modal isOpen>
                    <div>modalText</div>
                </Modal>
            );

            expect(dialogContentRule(rendered)).toContain('max-height: min(400px, 50vh)');
        });

        it('uses a pixel maxHeight when contentMaxHeight is a number', () => {
            const rendered = render(
                <Modal
                    isOpen
                    contentMaxHeight={250}
                >
                    <div>modalText</div>
                </Modal>
            );

            expect(dialogContentRule(rendered)).toContain('max-height: 250px');
        });

        it('uses a custom size when contentMaxHeight is a string', () => {
            const rendered = render(
                <Modal
                    isOpen
                    contentMaxHeight='80vh'
                >
                    <div>modalText</div>
                </Modal>
            );

            expect(dialogContentRule(rendered)).toContain('max-height: 80vh');
        });

        it('disables the content maxHeight when contentMaxHeight is false', () => {
            const rendered = render(
                <Modal
                    isOpen
                    contentMaxHeight={false}
                >
                    <div>modalText</div>
                </Modal>
            );

            expect(dialogContentRule(rendered)).not.toContain('max-height');
        });
    });

    describe('modal functionality', () => {
        it('calls handleClose when close icon is clicked', () => {
            const handleClose = jest.fn();
            const { container } = render(
                <Modal
                    isOpen
                    handleClose={handleClose}
                >
                    <div>modalText</div>
                </Modal>
            );

            fireEvent.click(container.querySelector('button[aria-label="Close"]'));

            expect(handleClose).toHaveBeenCalled();
        });

        it('calls handleClose when close button is clicked', () => {
            const handleClose = jest.fn();
            const { getByText } = render(
                <Modal
                    isOpen
                    handleClose={handleClose}
                    actionButton={<div>action</div>}
                >
                    <div>modalText</div>
                </Modal>
            );

            fireEvent.click(getByText(CANCEL_BUTTON_TEXT));

            expect(handleClose).toHaveBeenCalled();
        });

        it('calls handleClose when dialog container is clicked', () => {
            const handleClose = jest.fn();
            const { container } = render(
                <Modal
                    isOpen
                    handleClose={handleClose}
                    className='dialogContainer'
                >
                    <div>modalText</div>
                </Modal>
            );

            fireEvent.click(container.querySelector('div.dialogContainer'));

            expect(handleClose).toHaveBeenCalled();
        });

        it('does not call handleClose when dialog is clicked', () => {
            const handleClose = jest.fn();
            const { container } = render(
                <Modal
                    isOpen
                    handleClose={handleClose}
                    className='dialogContainer'
                >
                    <div>modalText</div>
                </Modal>
            );

            fireEvent.click(container.querySelector('div.dialogContainer').firstChild);

            expect(handleClose).not.toHaveBeenCalled();
        });

        it('calls mockHandleBackdropClick when the user clicks outside the modal', () => {
            const handleClose = jest.fn();
            const mockHandleBackdropClick = jest.fn();

            const { container } = render(
                <Modal
                    isOpen
                    handleClose={handleClose}
                    handleBackdropClick={mockHandleBackdropClick}
                    className='dialogContainer'
                >
                    <div>modalText</div>
                </Modal>
            );

            fireEvent.click(container.querySelector('div.dialogContainer'));

            expect(mockHandleBackdropClick).toHaveBeenCalled();
            expect(handleClose).not.toHaveBeenCalled();
        });

        it('calls handleClose when close icon is clicked', () => {
            const handleClose = jest.fn();
            const mockHandleBackdropClick = jest.fn();

            const { container } = render(
                <Modal
                    isOpen
                    handleClose={handleClose}
                    handleBackdropClick={mockHandleBackdropClick}
                    className='dialogContainer'
                >
                    <div>modalText</div>
                </Modal>
            );

            fireEvent.click(container.querySelector('button[aria-label="Close"]'));

            expect(mockHandleBackdropClick).not.toHaveBeenCalled();
            expect(handleClose).toHaveBeenCalled();
        });
    });
});
