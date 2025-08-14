// 10 comprehensive tests for rental ratio extraction robustness
const testCases = [
    {
        name: "Test 1: Original user example - 0.00 to 0",
        text: `Rental Schedule  
Rental Ratio (%):        0.00
   
Lease Property Tax:        
 
Refresh`,
        expected: "0"
    },
    {
        name: "Test 2: Whole number - 15.00 to 15",
        text: `Rental Schedule
Rental Ratio (%): 15.00
Lease Property Tax: None`,
        expected: "15"
    },
    {
        name: "Test 3: Decimal value - 12.50",
        text: `Rental Schedule
Rental Ratio (%): 12.50
Lease Property Tax:`,
        expected: "12.5"
    },
    {
        name: "Test 4: No percentage symbol",
        text: `Rental Schedule
Rental Ratio: 25.00
Lease Property Tax: Applicable`,
        expected: "25"
    },
    {
        name: "Test 5: No spaces after colon",
        text: `Rental Schedule
Rental Ratio(%):7.50
Lease Property Tax:`,
        expected: "7.5"
    },
    {
        name: "Test 6: Case variations",
        text: `RENTAL SCHEDULE
RENTAL RATIO (%): 5.00
LEASE PROPERTY TAX:`,
        expected: "5"
    },
    {
        name: "Test 7: Extra whitespace and tabs",
        text: `Rental Schedule\t
Rental Ratio (%):\t\t\t3.25\t\t
\t\tLease Property Tax:`,
        expected: "3.25"
    },
    {
        name: "Test 8: Underscores format",
        text: `rental_schedule
rental_ratio_(%): 10.75
lease_property_tax:`,
        expected: "10.75"
    },
    {
        name: "Test 9: Single decimal place",
        text: `Rental Schedule
Rental Ratio (%): 8.5
Lease Property Tax: None`,
        expected: "8.5"
    },
    {
        name: "Test 10: Large number with decimals",
        text: `Rental Schedule
Rental Ratio (%): 100.00
Lease Property Tax:`,
        expected: "100"
    }
];

function extractRentalRatio(text) {
    // Normalize the text for better matching
    const normalizedText = text.replace(/[_\t]/g, ' ').replace(/\s+/g, ' ');
    
    // Find "Rental Ratio" with optional "(%)" (case insensitive) and extract the numeric value
    const rentalRatioMatch = normalizedText.match(/rental\s*ratio\s*(?:\(%?\))?\s*:\s*([0-9]+\.?[0-9]*)/i);
    if (rentalRatioMatch) {
        const numericValue = parseFloat(rentalRatioMatch[1]);
        
        // Convert to simplest form (remove unnecessary decimal places)
        if (numericValue === Math.floor(numericValue)) {
            return numericValue.toString(); // Return as integer string if whole number
        } else {
            return numericValue.toString(); // Return with necessary decimal places
        }
    }
    
    return null;
}

console.log("Testing 10 comprehensive rental ratio extraction scenarios...\n");

let passedTests = 0;
testCases.forEach((testCase) => {
    const result = extractRentalRatio(testCase.text);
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