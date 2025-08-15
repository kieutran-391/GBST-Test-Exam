import { LightningElement, api, track, wire } from 'lwc';
import getOpportunities from '@salesforce/apex/OpportunityController.getOpportunities';
import updateAccountName from '@salesforce/apex/OpportunityController.updateAccountName';
import deleteOpportunities from '@salesforce/apex/OpportunityController.deleteOpportunities';
import createOpportunities from '@salesforce/apex/OpportunityController.createOpportunities';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { getRecord } from 'lightning/uiRecordApi';
import NAME_FIELD from '@salesforce/schema/Account.Name';
const FIELDS = [NAME_FIELD];

export default class OpportunityModal extends LightningElement {
    @api recordId;
    @track newName = '';
    @track opportunities = [];
    isLoading = false;

    columns = [
        { label: 'Name', fieldName: 'Name', type: 'text'},
        { label: 'Created Date', fieldName: 'CreatedDate', type: 'date' },
        { label: 'Last Modified', fieldName: 'LastModifiedDate', type: 'date' },
        { label: 'Days Since 01/01/2020', fieldName: 'daysSince2020', type: 'number' }
    ];

    @wire(getRecord, { recordId: '$recordId', fields: FIELDS })
    wiredAccount({ error, data }) {
        if (data) {
            this.newName = data.fields.Name.value;
        } else if (error) {
            console.error(error);
        }
    }

    connectedCallback() {
        this.loadData();
    }

    async loadData() {
        this.isLoading = true;
        try {
            const oppList = await getOpportunities({ accountId: this.recordId });
            this.opportunities = (oppList || []).map(o => ({
                ...o,
                daysSince2020: o.CreatedDate
                    ? Math.floor((new Date(o.CreatedDate) - new Date('2020-01-01')) / 86400000)
                    : null
            }));
        } catch (error) {
            this.showError('Failed to load data', error);
        }

        this.isLoading = false;
        
    }

    handleNameChange(event) {
        this.newName = event.target.value;
    }

    async saveName() {
        try {
            if (!this.newName.trim()) throw new Error('Name is required');
            await updateAccountName({ accountId: this.recordId, newName: this.newName });
            this.showToast('Success', 'Account name updated', 'success');
            await this.loadData();
        } catch (error) {
            this.showError('Failed to update name', error);
        }
    }

    async deleteAll() {
        try {
            await deleteOpportunities({ accountId: this.recordId });
            this.showToast('Success', 'Deleted all opportunities', 'success');
            await this.loadData();
        } catch (error) {
            this.showError('Failed to delete opportunities', error);
        }
    }

    async createTen() {
        try {
            await createOpportunities({ accountId: this.recordId });
            this.showToast('Success', 'Created 10 new opportunities', 'success');
            await this.loadData();
        } catch (error) {
            this.showError('Failed to create opportunities', error);
        }
    }

    showToast(title, message, variant) {
        this.dispatchEvent(new ShowToastEvent({ title, message, variant, mode: 'dismissable' }));
    }

    showError(title, error) {
        const message = error?.body?.message || error?.message || 'Unknown error';
        this.showToast(title, message, 'error');
    }

    closeModal() {
        this.dispatchEvent(new CustomEvent('closemodal'));
    }
}