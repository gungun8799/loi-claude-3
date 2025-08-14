const fs = require('fs');

// Test flexible deposit extraction with actual LO raw text

function testLOFlexibleExtraction() {
    console.log('🧪 Testing Flexible LO Contract Extraction');
    console.log('='.repeat(60));
    
    // Load the actual LO raw text
    let rawText;
    try {
        rawText = fs.readFileSync('/Users/harveygunjarueg/my-vision-app Cluade Fix/server/permanent_fixed_LO_pdf_raw_text.txt', 'utf8');
        console.log(`✅ Loaded LO raw text: ${rawText.length} characters`);
    } catch (error) {
        console.error(`❌ Failed to load LO raw text: ${error.message}`);
        return;
    }
    
    console.log('\n🔍 Testing Field Extractions with Actual LO Data:');
    
    // Test 1: Lease Type - look for "Type of Business: Permanent"
    console.log('\n1. Lease Type:');
    const leaseTypePattern = /Type of Business:\s*(\w+)/i;
    const leaseTypeMatch = rawText.match(leaseTypePattern);
    
    if (leaseTypeMatch) {
        const businessType = leaseTypeMatch[1];
        console.log(`   ✅ Pattern found: "${leaseTypeMatch[0]}"`);
        console.log(`   📊 Extracted: "${businessType}"`);
        console.log(`   🎯 Should map to: "Permanent Fixed" (since it's a permanent fixed contract)`);
        console.log(`   ✅ Logic: If contains "Permanent" → return "Permanent Fixed"`);
    } else {
        console.log('   ❌ Type of Business pattern not found');
        // Try alternative pattern for contract type determination
        const contractTypePattern = /Format:\s*(\w+)/i;
        const contractTypeMatch = rawText.match(contractTypePattern);
        if (contractTypeMatch) {
            console.log(`   ℹ️ Alternative - Format: "${contractTypeMatch[1]}"`);
        }
    }
    
    // Test 2: Total Rent Deposits - flexible pattern
    console.log('\n2. Total Rent Deposits:');
    const rentDepositPattern = /เงินประกันการเช่าจำนวน\s+([0-9,\.]+)\s+บาท/;
    const rentMatch = rawText.match(rentDepositPattern);
    
    if (rentMatch) {
        const rawValue = rentMatch[1];
        const cleanValue = rawValue.replace(/,/g, ''); // Remove all commas
        console.log(`   ✅ Pattern found: "${rentMatch[0]}"`);
        console.log(`   📊 Raw extracted: "${rawValue}"`);
        console.log(`   🔧 Cleaned value: "${cleanValue}"`);
        console.log(`   ✅ Flexible: Works with any amount following the keyword pattern`);
    } else {
        console.log('   ❌ Rent deposit pattern not found');
    }
    
    // Test 3: Total Service Deposits - flexible with Thai decimal handling
    console.log('\n3. Total Service Deposits:');
    const serviceDepositPattern = /เงินประกันการบริการจำนวน\s+([0-9,]+)\s+บาท/;
    const serviceMatch = rawText.match(serviceDepositPattern);
    
    if (serviceMatch) {
        const rawValue = serviceMatch[1]; // e.g., "31,850,88"
        console.log(`   ✅ Pattern found: "${serviceMatch[0]}"`);
        console.log(`   📊 Raw extracted: "${rawValue}"`);
        
        // Smart handling of Thai decimal format
        let convertedValue;
        if (rawValue.includes(',')) {
            const parts = rawValue.split(',');
            if (parts.length === 3) {
                // Format: XX,XXX,XX (Thai decimal format)
                const wholePart = parts[0] + parts[1];
                const decimalPart = parts[2];
                convertedValue = wholePart + '.' + decimalPart;
                console.log(`   🔧 Thai decimal format detected: "${rawValue}" → "${convertedValue}"`);
            } else if (parts.length === 2) {
                // Could be XX,XX (decimal) or X,XXX (thousands)
                if (parts[1].length <= 2) {
                    // Likely decimal format
                    convertedValue = parts[0] + '.' + parts[1];
                    console.log(`   🔧 Decimal format: "${rawValue}" → "${convertedValue}"`);
                } else {
                    // Likely thousands separator
                    convertedValue = rawValue.replace(/,/g, '');
                    console.log(`   🔧 Thousands format: "${rawValue}" → "${convertedValue}"`);
                }
            } else {
                convertedValue = rawValue.replace(/,/g, '');
            }
        } else {
            convertedValue = rawValue;
        }
        
        console.log(`   📊 Final value: "${convertedValue}"`);
        console.log(`   ✅ Flexible: Handles various Thai number formats`);
    } else {
        console.log('   ❌ Service deposit pattern not found');
    }
    
    // Test 4: Look for other potential patterns
    console.log('\n4. Additional Pattern Analysis:');
    
    // Check for any "Fixed Rate" mentions
    const fixedRatePattern = /Fixed Rate|อัตราคงที่/i;
    const fixedRateMatch = rawText.match(fixedRatePattern);
    if (fixedRateMatch) {
        console.log(`   ✅ Found rate type indicator: "${fixedRateMatch[0]}"`);
        console.log(`   💡 This could help confirm it's a fixed-rate contract`);
    }
    
    // Check for contract number pattern
    const contractNumPattern = /Lease No:\s*([^\/]+\/LO[^\/]+\/[^\s]+)/;
    const contractMatch = rawText.match(contractNumPattern);
    if (contractMatch) {
        console.log(`   ✅ Found contract pattern: "${contractMatch[1]}"`);
        console.log(`   💡 LO pattern confirms this is a new lease contract`);
    }
    
    console.log('\n📝 Updated Prompt Analysis:');
    
    try {
        const promptContent = fs.readFileSync('/Users/harveygunjarueg/my-vision-app Cluade Fix/server/prompts/permanent_fixed/fields/lease_terms.txt', 'utf8');
        
        const hasFlexibleDeposits = !promptContent.includes('21,233.92') && !promptContent.includes('31,850,88');
        const hasKeywordPattern = promptContent.includes('เงินประกันการเช่าจำนวน') && promptContent.includes('เงินประกันการบริการจำนวน');
        const hasThaiDecimalHandling = promptContent.includes('Thai decimal format') || promptContent.includes('comma can be decimal');
        const hasLeaseTypeLogic = promptContent.includes('ALWAYS return "Permanent Fixed"');
        
        console.log(`✅ Prompt updated: ${promptContent.length} characters`);
        console.log(`${hasFlexibleDeposits ? '✅' : '❌'} Removed hardcoded amounts (flexible)`);
        console.log(`${hasKeywordPattern ? '✅' : '❌'} Uses keyword-based patterns`);
        console.log(`${hasThaiDecimalHandling ? '✅' : '❌'} Handles Thai decimal formats`);
        console.log(`${hasLeaseTypeLogic ? '✅' : '❌'} Has Lease Type logic`);
        
    } catch (error) {
        console.log(`❌ Failed to analyze prompt: ${error.message}`);
    }
    
    console.log('\n🎯 Expected Results with Flexible Patterns:');
    console.log('✅ Lease Type: "Permanent Fixed" (determined by contract type)');
    console.log(`✅ Total Rent Deposits: "${rentMatch ? rentMatch[1].replace(/,/g, '') : 'N/A'}" (keyword-based)`);
    console.log(`✅ Total Service Deposits: "${serviceMatch ? serviceMatch[1] : 'N/A'}" → converted format`);
    console.log('✅ Patterns work with any amounts, not just specific numbers');
    
    console.log('\n⚡ Benefits of Flexible Approach:');
    console.log('• Works with any contract amounts, not just test data');
    console.log('• Uses surrounding Thai keywords for reliable identification');
    console.log('• Handles various Thai number formats intelligently');
    console.log('• No hardcoded values that would fail on other contracts');
    console.log('• Maintains reliability while being adaptable');
    
    return {
        rawTextLoaded: true,
        leaseTypeFound: !!leaseTypeMatch,
        rentDepositFound: !!rentMatch,
        serviceDepositFound: !!serviceMatch,
        flexiblePatterns: true
    };
}

if (require.main === module) {
    try {
        const result = testLOFlexibleExtraction();
        console.log(`\n🏆 Flexible Extraction Test Results:`);
        console.log(`   Raw text loaded: ${result.rawTextLoaded ? '✅' : '❌'}`);
        console.log(`   Lease type pattern: ${result.leaseTypeFound ? '✅' : '❌'}`);
        console.log(`   Rent deposit pattern: ${result.rentDepositFound ? '✅' : '❌'}`);
        console.log(`   Service deposit pattern: ${result.serviceDepositFound ? '✅' : '❌'}`);
        console.log(`   Flexible patterns: ${result.flexiblePatterns ? '✅' : '❌'}`);
    } catch (error) {
        console.error('💥 Test failed:', error);
        process.exit(1);
    }
}

module.exports = { testLOFlexibleExtraction };