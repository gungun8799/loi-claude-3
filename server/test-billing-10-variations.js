// 10 variation tests for billing option extraction robustness
const variationTests = [
    {
        name: "Test 1: Extra whitespace and tabs",
        text: `Recurring Billing\t\t
Billing Option:\t\t\t        
\t\tCalendar Month\t\t


\t\tAnniversary Month\t\t

   
Billing Frequency:\t\tMonthly`,
        expected: "Calendar Month"
    },
    {
        name: "Test 2: Case variations",
        text: `RECURRING BILLING  
BILLING OPTION:        
calendar month


anniversary month

   
BILLING FREQUENCY:        MONTHLY`,
        expected: "Calendar Month"  // Should normalize case
    },
    {
        name: "Test 3: Multiple spaces between words",
        text: `Recurring    Billing  
Billing    Option:        
Calendar    Month


Anniversary    Month

   
Billing    Frequency:        Monthly`,
        expected: "Calendar Month"
    },
    {
        name: "Test 4: Anniversary Month selected with extra formatting",
        text: `*** Recurring Billing ***
==> Billing Option: <==
        
        Anniversary Month
        
        
        Calendar Month
        
Billing Frequency: Monthly`,
        expected: "Anniversary Month"
    },
    {
        name: "Test 5: Minimal spacing format",
        text: `RecurringBilling
BillingOption:CalendarMonth
AnniversaryMonth
BillingFrequency:Monthly`,
        expected: "Calendar Month"
    },
    {
        name: "Test 6: Different order with Anniversary first",
        text: `Billing Configuration
Billing Option:
Anniversary Month
Calendar Month
Payment Terms: Due in 7 days`,
        expected: "Anniversary Month"
    },
    {
        name: "Test 7: With HTML-like formatting",
        text: `<div>Recurring Billing</div>
<label>Billing Option:</label>
<option>Calendar Month</option>
<option>Anniversary Month</option>
<span>Billing Frequency: Monthly</span>`,
        expected: "Calendar Month"
    },
    {
        name: "Test 8: With numbers and special chars",
        text: `1. Recurring Billing  
2. Billing Option: ............ 
   >> Calendar Month <<


   >> Anniversary Month <<

3. Billing Frequency: Monthly`,
        expected: "Calendar Month"
    },
    {
        name: "Test 9: Reverse order selection",
        text: `Billing Settings
Billing Option:

Anniversary Month


Calendar Month

Frequency: Monthly`,
        expected: "Anniversary Month"
    },
    {
        name: "Test 10: Mixed case with underscore",
        text: `recurring_billing  
billing_option:        
Calendar_Month


Anniversary_Month

billing_frequency: monthly`,
        expected: "Calendar Month"  // Should handle underscores
    }
];

function extractBillingOption(text) {
    // Normalize the text for better matching
    const normalizedText = text.replace(/[_\t]/g, ' ').replace(/\s+/g, ' ');
    
    // Find "Billing Option:" (case insensitive) with more flexible pattern
    const billingOptionMatch = normalizedText.match(/billing\s*option\s*:/i);
    if (!billingOptionMatch) return null;
    
    const billingOptionIndex = billingOptionMatch.index + billingOptionMatch[0].length;
    const afterBillingOption = normalizedText.substring(billingOptionIndex);
    
    // Look for both options after "Billing Option:" (case insensitive, flexible spacing)
    const calendarMatch = afterBillingOption.match(/calendar\s*month/i);
    const anniversaryMatch = afterBillingOption.match(/anniversary\s*month/i);
    
    if (!calendarMatch && !anniversaryMatch) return null;
    if (calendarMatch && !anniversaryMatch) return "Calendar Month";
    if (anniversaryMatch && !calendarMatch) return "Anniversary Month";
    
    // Both found - return the one that appears first
    const calendarIndex = afterBillingOption.search(/calendar\s*month/i);
    const anniversaryIndex = afterBillingOption.search(/anniversary\s*month/i);
    
    return calendarIndex < anniversaryIndex ? "Calendar Month" : "Anniversary Month";
}

console.log("Testing 10 variations for billing option extraction robustness...\n");

let passedTests = 0;
variationTests.forEach((testCase, index) => {
    const result = extractBillingOption(testCase.text);
    const passed = result === testCase.expected;
    
    console.log(`${testCase.name}`);
    console.log(`Expected: ${testCase.expected}`);
    console.log(`Got: ${result}`);
    console.log(`Status: ${passed ? "✅ PASS" : "❌ FAIL"}`);
    console.log("");
    
    if (passed) passedTests++;
});

console.log(`Final Results: ${passedTests}/${variationTests.length} tests passed`);
console.log(`Success rate: ${(passedTests/variationTests.length*100).toFixed(1)}%`);

if (passedTests === variationTests.length) {
    console.log("🎉 ALL TESTS PASSED! The extraction pattern is robust and ready for production.");
} else {
    console.log("⚠️  Some tests failed. Pattern needs refinement.");
}