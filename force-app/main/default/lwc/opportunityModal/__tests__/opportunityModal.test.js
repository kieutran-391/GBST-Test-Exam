import { createElement } from 'lwc';
import OpportunityModal from 'c/opportunityModal';
import getOpportunities from '@salesforce/apex/OpportunityController.getOpportunities';
import updateAccountName from '@salesforce/apex/OpportunityController.updateAccountName';
import deleteOpportunities from '@salesforce/apex/OpportunityController.deleteOpportunities';
import createOpportunities from '@salesforce/apex/OpportunityController.createOpportunities';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { getRecord } from 'lightning/uiRecordApi';

// Mock Apex
jest.mock('@salesforce/apex/OpportunityController.getOpportunities', () => jest.fn());
jest.mock('@salesforce/apex/OpportunityController.updateAccountName', () => jest.fn());
jest.mock('@salesforce/apex/OpportunityController.deleteOpportunities', () => jest.fn());
jest.mock('@salesforce/apex/OpportunityController.createOpportunities', () => jest.fn());

// Mock getRecord wire adapter
jest.mock('lightning/uiRecordApi', () => {
    return {
        getRecord: jest.fn()
    };
});

// Mock ShowToastEvent
jest.mock('lightning/platformShowToastEvent', () => {
    return {
        ShowToastEvent: jest.fn()
    };
});

describe('c-opportunity-modal', () => {
    let element;

    beforeEach(() => {
        element = createElement('c-opportunity-modal', {
            is: OpportunityModal
        });
        element.recordId = '001xx000003NGsYAAW';
        document.body.appendChild(element);
        jest.clearAllMocks();
    });

    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('calls loadData on connectedCallback', async () => {
        getOpportunities.mockResolvedValue([]);
        element.connectedCallback();
        await Promise.resolve();
        expect(getOpportunities).toHaveBeenCalledWith({ accountId: '001xx000003NGsYAAW' });
    });

    it('loadData sets opportunities with daysSince2020', async () => {
        const mockData = [
            { Name: 'Opp1', CreatedDate: '2021-01-02', LastModifiedDate: '2021-01-05' }
        ];
        getOpportunities.mockResolvedValue(mockData);

        await element.loadData();
        expect(element.opportunities[0].daysSince2020).toBe(
            Math.floor((new Date('2021-01-02') - new Date('2020-01-01')) / 86400000)
        );
    });

    it('loadData handles error', async () => {
        getOpportunities.mockRejectedValue({ message: 'error here' });

        await element.loadData();
        expect(ShowToastEvent).toHaveBeenCalledWith(
            expect.objectContaining({ title: 'Failed to load data', variant: 'error' })
        );
    });

    it('saveName success', async () => {
        element.newName = 'New Name';
        updateAccountName.mockResolvedValue({});
        getOpportunities.mockResolvedValue([]);

        await element.saveName();
        expect(updateAccountName).toHaveBeenCalledWith({
            accountId: '001xx000003NGsYAAW',
            newName: 'New Name'
        });
        expect(ShowToastEvent).toHaveBeenCalledWith(
            expect.objectContaining({ title: 'Success', variant: 'success' })
        );
    });

    it('saveName fails when empty', async () => {
        element.newName = '  ';
        await element.saveName();
        expect(ShowToastEvent).toHaveBeenCalledWith(
            expect.objectContaining({ title: 'Failed to update name', variant: 'error' })
        );
    });

    it('deleteAll success', async () => {
        deleteOpportunities.mockResolvedValue({});
        getOpportunities.mockResolvedValue([]);

        await element.deleteAll();
        expect(deleteOpportunities).toHaveBeenCalled();
        expect(ShowToastEvent).toHaveBeenCalledWith(
            expect.objectContaining({ title: 'Success', variant: 'success' })
        );
    });

    it('deleteAll error', async () => {
        deleteOpportunities.mockRejectedValue({ message: 'Delete failed' });

        await element.deleteAll();
        expect(ShowToastEvent).toHaveBeenCalledWith(
            expect.objectContaining({ title: 'Failed to delete opportunities', variant: 'error' })
        );
    });

    it('createTen success', async () => {
        createOpportunities.mockResolvedValue({});
        getOpportunities.mockResolvedValue([]);

        await element.createTen();
        expect(createOpportunities).toHaveBeenCalled();
        expect(ShowToastEvent).toHaveBeenCalledWith(
            expect.objectContaining({ title: 'Success', variant: 'success' })
        );
    });

    it('createTen error', async () => {
        createOpportunities.mockRejectedValue({ message: 'Create failed' });

        await element.createTen();
        expect(ShowToastEvent).toHaveBeenCalledWith(
            expect.objectContaining({ title: 'Failed to create opportunities', variant: 'error' })
        );
    });

    it('closeModal dispatches event', () => {
        const handler = jest.fn();
        element.addEventListener('closemodal', handler);
        element.closeModal();
        expect(handler).toHaveBeenCalled();
    });
});
