// 10 comprehensive tests for billing frequency extraction robustness
const testCases = [
    {
        name: "Test 1: Original user example - Monthly",
        text: `Recurring Billing  
Billing Option:        
Calendar Month

Billing Frequency:        Monthly
   
Payment Term:        Due in 7 days`,
        expected: "Monthly"
    },
    {
        name: "Test 2: Single line format",
        text: `Recurring Billing
Billing Frequency: Weekly
Payment Term: Due in 7 days`,
        expected: "Weekly"
    },
    {
        name: "Test 3: No spaces after colon",
        text: `Billing Settings
Billing Frequency:Quarterly
Payment Term: Net 30`,
        expected: "Quarterly"
    },
    {
        name: "Test 4: Case variations",
        text: `BILLING SECTION
BILLING FREQUENCY: MONTHLY
PAYMENT TERM: DUE IN 7 DAYS`,
        expected: "MONTHLY"
    },
    {
        name: "Test 5: Extra whitespace and tabs",
        text: `Recurring Billing\t
Billing Frequency:\t\t\tMonthly\t\t
\t\tPayment Term:\tDue in 7 days`,
        expected: "Monthly"
    },
    {
        name: "Test 6: Underscores format",
        text: `billing_configuration
billing_frequency: annually
payment_term: net_30`,
        expected: "annually"
    },
    {
        name: "Test 7: Mixed case frequency",
        text: `Billing Configuration
Billing Frequency: WeEkLy
Payment Terms: Due in 5 days`,
        expected: "WeEkLy"
    },
    {
        name: "Test 8: With HTML-like formatting",
        text: `<div>Billing Settings</div>
<label>Billing Frequency:</label> <span>Monthly</span>
<label>Payment Term:</label> <span>Due in 7 days</span>`,
        expected: "Monthly"
    },
    {
        name: "Test 9: Multiple lines with newlines",
        text: `Recurring Billing

Billing Frequency:
Monthly

Payment Term:
Due in 7 days`,
        expected: "Monthly"
    },
    {
        name: "Test 10: Special characters and numbers",
        text: `*** Billing Configuration ***
==> Billing Frequency: <== Quarterly
==> Payment Term: <== Net 30 days`,
        expected: "Quarterly"
    }
];

function extractBillingFrequency(text) {
    // Normalize the text for better matching
    const normalizedText = text.replace(/[_\t]/g, ' ').replace(/\s+/g, ' ');
    
    // Find "Billing Frequency:" (case insensitive) and extract just the frequency word
    const billingFrequencyMatch = normalizedText.match(/billing\s*frequency\s*:\s*([^\s\n\r<>=]+)/i);
    if (billingFrequencyMatch) {
        return billingFrequencyMatch[1].trim();
    }
    
    // Alternative pattern for HTML-like format
    const htmlMatch = normalizedText.match(/billing\s*frequency[^>]*>\s*<[^>]*>\s*([^<\s]+)/i);
    if (htmlMatch) {
        return htmlMatch[1].trim();
    }
    
    // Pattern for special characters format like "==> Billing Frequency: <== Quarterly"
    const specialMatch = normalizedText.match(/billing\s*frequency[^:]*:\s*[<>=]*\s*([^\s<>=]+)/i);
    if (specialMatch) {
        return specialMatch[1].trim();
    }
    
    return null;
}

console.log("Testing 10 comprehensive billing frequency extraction scenarios...\n");

let passedTests = 0;
testCases.forEach((testCase) => {
    const result = extractBillingFrequency(testCase.text);
    const passed = result === testCase.expected;
    
    console.log(`${testCase.name}`);
    console.log(`Expected: "${testCase.expected}"`);
    console.log(`Got: "${result}"`);
    console.log(`Status: ${passed ? "✅ PASS" : "❌ FAIL"}`);
    console.log("");
    
    if (passed) passedTests++;
});

console.log(`Final Results: ${passedTests}/${testCases.length} tests passed`);
console.log(`Success rate: ${(passedTests/testCases.length*100).toFixed(1)}%`);

if (passedTests === testCases.length) {
    console.log("🎉 ALL TESTS PASSED! The extraction pattern is robust and ready for production.");
} else {
    console.log("⚠️  Some tests failed. Pattern needs refinement.");
}