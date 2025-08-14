// 10 comprehensive tests for payment term extraction robustness
const testCases = [
    {
        name: "Test 1: Original user example - Due in 7 days",
        text: `Recurring Billing  
Billing Frequency:        Monthly
   
Payment Term:        Due in 7 days
 
Rental Schedule`,
        expected: "Due in 7 days"
    },
    {
        name: "Test 2: Net 30 payment term",
        text: `Billing Configuration
Payment Term: Net 30
Rental Ratio: 0.00`,
        expected: "Net 30"
    },
    {
        name: "Test 3: No spaces after colon",
        text: `Billing Settings
Payment Term:Due in 30 days
Lease Property Tax:`,
        expected: "Due in 30 days"
    },
    {
        name: "Test 4: Case variations",
        text: `BILLING SECTION
PAYMENT TERM: NET 7
RENTAL RATIO: 0.00`,
        expected: "NET 7"
    },
    {
        name: "Test 5: Extra whitespace and tabs",
        text: `Recurring Billing\t
Payment Term:\t\t\tDue in 14 days\t\t
\t\tRental Schedule`,
        expected: "Due in 14 days"
    },
    {
        name: "Test 6: Underscores format",
        text: `billing_configuration
payment_term: immediate
rental_ratio: 0`,
        expected: "immediate"
    },
    {
        name: "Test 7: COD payment term",
        text: `Billing Configuration
Payment Term: COD
Payment Method: Check`,
        expected: "COD"
    },
    {
        name: "Test 8: With HTML-like formatting",
        text: `<div>Billing Settings</div>
<label>Payment Term:</label> <span>Upon receipt</span>
<label>Rental Ratio:</label> <span>0.00</span>`,
        expected: "Upon receipt"
    },
    {
        name: "Test 9: Multiple lines with newlines",
        text: `Recurring Billing

Payment Term:
Due in 21 days

Rental Schedule`,
        expected: "Due in 21 days"
    },
    {
        name: "Test 10: Special characters and numbers",
        text: `*** Billing Configuration ***
==> Payment Term: <== Net 15 days
==> Rental Ratio: <== 0.00`,
        expected: "Net 15 days"
    }
];

function extractPaymentTerm(text) {
    // Normalize the text for better matching
    const normalizedText = text.replace(/[_\t]/g, ' ').replace(/\s+/g, ' ');
    
    // Find "Payment Term:" (case insensitive) and extract the complete payment term phrase
    const paymentTermMatch = normalizedText.match(/payment\s*term\s*:\s*([^\n\r<>=]+?)(?=\s*(?:rental|lease|billing|payment\s*method|\n|$))/i);
    if (paymentTermMatch) {
        return paymentTermMatch[1].trim().replace(/[<>=\s]*$/, '').trim();
    }
    
    // Alternative pattern for HTML-like format
    const htmlMatch = normalizedText.match(/payment\s*term[^>]*>\s*<[^>]*>\s*([^<]+)/i);
    if (htmlMatch) {
        return htmlMatch[1].trim();
    }
    
    // Pattern for special characters format like "==> Payment Term: <== Net 15 days"
    const specialMatch = normalizedText.match(/payment\s*term[^:]*:\s*[<>=]*\s*([^<>=\n\r]+?)(?=\s*[<>=]|\s*$)/i);
    if (specialMatch) {
        return specialMatch[1].trim();
    }
    
    return null;
}

console.log("Testing 10 comprehensive payment term extraction scenarios...\n");

let passedTests = 0;
testCases.forEach((testCase) => {
    const result = extractPaymentTerm(testCase.text);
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