public with sharing class OpportunityController {
    @AuraEnabled
    public static List<Opportunity> getOpportunities(Id accountId) {
        return [
            SELECT Id, Name, CreatedDate, LastModifiedDate
            FROM Opportunity
            WHERE AccountId = :accountId
        ];
    }


    @AuraEnabled
    public static void updateAccountName(Id accountId, String newName) {
        Account acc = new Account(Id = accountId, Name = newName.trim());
        update acc;
    }

    @AuraEnabled
    public static void deleteOpportunities(Id accountId) {
        List<Opportunity> opps = [SELECT Id FROM Opportunity WHERE AccountId = :accountId];
        if(opps.size() > 0) {
            delete opps;
        }
    }

    @AuraEnabled
    public static void createOpportunities(Id accountId) {
        List<Opportunity> newOpps = new List<Opportunity>();
        for (Integer i = 1; i <= 10; i++) {
            newOpps.add(new Opportunity(
                Name = 'Auto Opportunity ' + i,
                AccountId = accountId,
                CloseDate = Date.today().addDays(30),
                StageName = 'New'
            ));
        }
        insert newOpps;
    }
}