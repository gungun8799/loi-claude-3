// Comprehensive test for billing option extraction
const testCases = [
    {
        name: "Original user example - Calendar Month selected",
        text: `Recurring Billing  
Billing Option:        
Calendar Month


Anniversary Month

   
Billing Frequency:        Monthly`,
        expected: "Calendar Month"
    },
    {
        name: "Anniversary Month selected first",
        text: `Recurring Billing  
Billing Option:        
Anniversary Month


Calendar Month

   
Billing Frequency:        Monthly`,
        expected: "Anniversary Month"
    },
    {
        name: "Single line format - Calendar Month",
        text: `Recurring Billing
Billing Option: Calendar Month
Billing Frequency: Monthly`,
        expected: "Calendar Month"
    },
    {
        name: "Single line format - Anniversary Month", 
        text: `Recurring Billing
Billing Option: Anniversary Month
Billing Frequency: Monthly`,
        expected: "Anniversary Month"
    },
    {
        name: "Different spacing and formatting",
        text: `Recurring Billing
Billing Option:


        Calendar Month
Anniversary Month

Billing Frequency: Monthly`,
        expected: "Calendar Month"
    }
];

function extractBillingOption(text) {
    // Find "Billing Option:" and then get the first Calendar Month or Anniversary Month that follows
    const billingOptionIndex = text.indexOf("Billing Option:");
    if (billingOptionIndex === -1) return null;
    
    const afterBillingOption = text.substring(billingOptionIndex);
    
    // Look for both options after "Billing Option:"
    const calendarMatch = afterBillingOption.match(/Calendar Month/i);
    const anniversaryMatch = afterBillingOption.match(/Anniversary Month/i);
    
    if (!calendarMatch && !anniversaryMatch) return null;
    if (calendarMatch && !anniversaryMatch) return "Calendar Month";
    if (anniversaryMatch && !calendarMatch) return "Anniversary Month";
    
    // Both found - return the one that appears first
    const calendarIndex = afterBillingOption.indexOf("Calendar Month");
    const anniversaryIndex = afterBillingOption.indexOf("Anniversary Month");
    
    return calendarIndex < anniversaryIndex ? "Calendar Month" : "Anniversary Month";
}

console.log("Testing comprehensive billing option extraction...\n");

let passedTests = 0;
testCases.forEach((testCase, index) => {
    const result = extractBillingOption(testCase.text);
    const passed = result === testCase.expected;
    
    console.log(`Test ${index + 1}: ${testCase.name}`);
    console.log(`Expected: ${testCase.expected}`);
    console.log(`Got: ${result}`);
    console.log(`Status: ${passed ? "PASS" : "FAIL"}`);
    console.log("");
    
    if (passed) passedTests++;
});

console.log(`Results: ${passedTests}/${testCases.length} tests passed`);
console.log(`Success rate: ${(passedTests/testCases.length*100).toFixed(1)}%`);