@isTest
private class OpportunityControllerTest {
    
    private static Account createTestData() {
        Account acc = new Account(Name = 'Test Account');
        insert acc;
        
        List<Opportunity> oppList = new List<Opportunity>();
        for (Integer i = 1; i <= 3; i++) {
            oppList.add(new Opportunity(
                Name = 'Test Opp ' + i,
                AccountId = acc.Id,
                CloseDate = Date.today(),
                StageName = 'Prospecting'
            ));
        }
        insert oppList;
        
        return acc;
    }
    
    @isTest
    static void testGetOpportunities() {
        Account acc = createTestData();
        
        Test.startTest();
        List<Opportunity> opps = OpportunityController.getOpportunities(acc.Id);
        Test.stopTest();
        
        System.assertEquals(3, opps.size(), 'Should return 3 opportunities');
    }
    
    @isTest
    static void testUpdateAccountName() {
        Account acc = createTestData();
        
        Test.startTest();
        OpportunityController.updateAccountName(acc.Id, 'Updated Account Name');
        Test.stopTest();
        
        Account updatedAcc = [SELECT Name FROM Account WHERE Id = :acc.Id];
        System.assertEquals('Updated Account Name', updatedAcc.Name, 'Account name should be updated');
    }
    
    @isTest
    static void testDeleteOpportunities() {
        Account acc = createTestData();
        
        Test.startTest();
        OpportunityController.deleteOpportunities(acc.Id);
        Test.stopTest();
        
        Integer oppCount = [SELECT COUNT() FROM Opportunity WHERE AccountId = :acc.Id];
        System.assertEquals(0, oppCount, 'All opportunities should be deleted');
    }
    
    @isTest
    static void testCreateOpportunities() {
        Account acc = createTestData();
        delete [SELECT Id FROM Opportunity WHERE AccountId = :acc.Id];
        
        Test.startTest();
        OpportunityController.createOpportunities(acc.Id);
        Test.stopTest();
        
        Integer oppCount = [SELECT COUNT() FROM Opportunity WHERE AccountId = :acc.Id];
        System.assertEquals(10, oppCount, 'Created 10 opportunity record');
    }
}