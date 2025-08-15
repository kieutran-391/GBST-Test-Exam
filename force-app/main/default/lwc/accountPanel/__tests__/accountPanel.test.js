import { createElement } from 'lwc';
import AccountPanel from 'c/accountPanel';
import OpportunityModal from 'c/opportunityModal';

// Mock OpportunityModal component
jest.mock(
    'c/opportunityModal',
    () => {
        return {
            default: jest.fn().mockImplementation(() => {
                return {
                    dispatchEvent: jest.fn()
                };
            })
        };
    },
    { virtual: true }
);

describe('c-account-panel', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
        jest.clearAllMocks();
    });

    it('renders button initially without modal', () => {
        const element = createElement('c-account-panel', {
            is: AccountPanel
        });
        element.recordId = '001xx000003NGsYAAW';
        document.body.appendChild(element);

        // Check if button exists
        const button = element.shadowRoot.querySelector('lightning-button');
        expect(button).not.toBeNull();

        // Modal should not be rendered initially
        expect(
            element.shadowRoot.querySelector('c-opportunity-modal')
        ).toBeNull();
    });

    it('shows modal when button is clicked', async () => {
        const element = createElement('c-account-panel', {
            is: AccountPanel
        });
        document.body.appendChild(element);

        const button = element.shadowRoot.querySelector('lightning-button');
        button.click();

        // Wait for DOM to re-render
        await Promise.resolve();

        const modal = element.shadowRoot.querySelector('c-opportunity-modal');
        expect(modal).not.toBeNull();
    });

    it('closes modal when closemodal event is fired', async () => {
        const element = createElement('c-account-panel', {
            is: AccountPanel
        });
        document.body.appendChild(element);

        // Click button to open modal
        element.shadowRoot.querySelector('lightning-button').click();
        await Promise.resolve();

        let modal = element.shadowRoot.querySelector('c-opportunity-modal');
        expect(modal).not.toBeNull();

        // Dispatch closemodal event
        modal.dispatchEvent(new CustomEvent('closemodal'));
        await Promise.resolve();

        // Modal should be removed
        modal = element.shadowRoot.querySelector('c-opportunity-modal');
        expect(modal).toBeNull();
    });
});
