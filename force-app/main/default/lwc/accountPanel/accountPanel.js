import { LightningElement, api, track } from 'lwc';

export default class AccountPanel extends LightningElement {
    @api recordId;
    @track isShowModal = false;

    connectedCallback() {
        console.log('recordId--', this.recordId);
    }

    showModalBox() {  
        this.isShowModal = true;
    }

    closeModal() {
        this.isShowModal = false;
    }
}