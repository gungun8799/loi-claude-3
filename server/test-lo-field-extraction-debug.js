const fs = require('fs');

// Debug test function to check field extraction with actual LO raw text

function testLOFieldExtractionDebug() {
    console.log('🧪 LO Field Extraction Debug Test');
    console.log('='.repeat(70));
    
    // Load the actual LO raw text
    let rawText;
    try {
        rawText = fs.readFileSync('/Users/harveygunjarueg/my-vision-app Cluade Fix/server/permanent_fixed_LO_pdf_raw_text.txt', 'utf8');
        console.log(`✅ Loaded LO raw text: ${rawText.length} characters`);
    } catch (error) {
        console.error(`❌ Failed to load LO raw text: ${error.message}`);
        return;
    }
    
    console.log('\n🔍 DEBUGGING FIELD EXTRACTIONS:');
    
    // 1. Tenant Type - should find "PN Health & Beauty" 
    console.log('\n1. Tenant Type:');
    console.log('   🔍 Looking for business category patterns...');
    
    const tenantTypePatterns = [
        /Business Category:\s*([^[]+)/i,
        /Type:\s*([^[]+)/i,
        /PN [^[]+/g
    ];
    
    tenantTypePatterns.forEach((pattern, index) => {
        const match = rawText.match(pattern);
        if (match) {
            console.log(`   ✅ Pattern ${index + 1} found: "${match[0].trim()}"`);
            console.log(`   📊 Extracted: "${match[1] ? match[1].trim() : match[0].trim()}"`);
        }
    });
    
    // 2. Year 1 Monthly Amount of rent - search for rent amounts
    console.log('\n2. Year 1 : Monthly Amount of rent:');
    console.log('   🔍 Looking for monthly rent patterns...');
    
    const rentPatterns = [
        /ค่าเช่า\s+([0-9,\.]+)/g,
        /Rent per Month\s+([0-9,\.]+)/g,
        /ค่าเช่า\s+([0-9,\.]+)\s*ต่อเดือน/g,
        /([0-9,\.]+)\s*บาทต่อเดือน/g
    ];
    
    rentPatterns.forEach((pattern, index) => {
        const matches = [...rawText.matchAll(pattern)];
        if (matches.length > 0) {
            console.log(`   ✅ Pattern ${index + 1} found ${matches.length} matches:`);
            matches.slice(0, 3).forEach((match, i) => {
                console.log(`     ${i + 1}. "${match[0]}" → amount: "${match[1]}"`);
            });
        }
    });
    
    // 3. Year 1 Monthly Amount of service - search for service amounts
    console.log('\n3. Year 1 : Monthly Amount of service:');
    console.log('   🔍 Looking for monthly service patterns...');
    
    const servicePatterns = [
        /ค่าบริการ\s+([0-9,\.]+)/g,
        /ค่าบริการ\s+([0-9,\.]+)\s*ต่อเดือน/g,
        /Service.*?([0-9,\.]+)/gi
    ];
    
    servicePatterns.forEach((pattern, index) => {
        const matches = [...rawText.matchAll(pattern)];
        if (matches.length > 0) {
            console.log(`   ✅ Pattern ${index + 1} found ${matches.length} matches:`);
            matches.slice(0, 3).forEach((match, i) => {
                console.log(`     ${i + 1}. "${match[0]}" → amount: "${match[1]}"`);
            });
        }
    });
    
    // 4. Total Rent Deposits - already tested but double-check
    console.log('\n4. Total Rent Deposits:');
    const rentDepositPattern = /เงินประกันการเช่าจำนวน\s+([0-9,\.]+)\s+บาท/;
    const rentDepositMatch = rawText.match(rentDepositPattern);
    
    if (rentDepositMatch) {
        console.log(`   ✅ Found: "${rentDepositMatch[0]}"`);
        console.log(`   📊 Amount: "${rentDepositMatch[1]}"`);
    } else {
        console.log('   ❌ Pattern not found');
        // Try alternative patterns
        console.log('   🔍 Trying alternative patterns...');
        const altPatterns = [
            /เงินประกัน.*เช่า.*([0-9,\.]+)/i,
            /เงิน.*ประกัน.*([0-9,\.]+).*บาท/i
        ];
        altPatterns.forEach((pattern, i) => {
            const match = rawText.match(pattern);
            if (match) console.log(`   ℹ️ Alt ${i + 1}: "${match[0]}"`);
        });
    }
    
    // 5. Total Service Deposits - already tested but double-check
    console.log('\n5. Total Service Deposits:');
    const serviceDepositPattern = /เงินประกันการบริการจำนวน\s+([0-9,]+)\s+บาท/;
    const serviceDepositMatch = rawText.match(serviceDepositPattern);
    
    if (serviceDepositMatch) {
        console.log(`   ✅ Found: "${serviceDepositMatch[0]}"`);
        console.log(`   📊 Amount: "${serviceDepositMatch[1]}"`);
    } else {
        console.log('   ❌ Pattern not found - checking alternatives...');
    }
    
    // 6. Other service charges - search for various service charge patterns
    console.log('\n6. Other Service Charges:');
    console.log('   🔍 Looking for additional service charge patterns...');
    
    const otherServicePatterns = [
        /ค่าบริการพิเศษ[^0-9]*([0-9,\.]+)/g,
        /ค่า[^ค]*([0-9,\.]+)\s*บาทต่อ/g,
        /([0-9,\.]+)\s*บาทต่อหน่วย/g,
        /ค่าน้ำ\s*([0-9,\.]+)/g,
        /ค่าไฟฟ้า\s*([0-9,\.]+)/g
    ];
    
    otherServicePatterns.forEach((pattern, index) => {
        const matches = [...rawText.matchAll(pattern)];
        if (matches.length > 0) {
            console.log(`   ✅ Service pattern ${index + 1} found ${matches.length} matches:`);
            matches.slice(0, 2).forEach((match, i) => {
                console.log(`     ${i + 1}. "${match[0].trim()}" → amount: "${match[1]}"`);
            });
        }
    });
    
    // 7. Show context around key sections
    console.log('\n📋 CONTEXT ANALYSIS:');
    
    // Find business category context
    const businessCategoryIndex = rawText.indexOf('Business Category:');
    if (businessCategoryIndex !== -1) {
        const context = rawText.substring(businessCategoryIndex, businessCategoryIndex + 200);
        console.log('\n📍 Business Category Context:');
        console.log(`"${context}..."`);
    }
    
    // Find rent/service fee context
    const feeIndex = rawText.indexOf('ค่าเช่า');
    if (feeIndex !== -1) {
        const context = rawText.substring(feeIndex - 50, feeIndex + 200);
        console.log('\n📍 Rent/Service Fee Context:');
        console.log(`"...${context}..."`);
    }
    
    // Find deposit context
    const depositIndex = rawText.indexOf('เงินประกัน');
    if (depositIndex !== -1) {
        const context = rawText.substring(depositIndex - 50, depositIndex + 300);
        console.log('\n📍 Deposit Context:');
        console.log(`"...${context}..."`);
    }
    
    console.log('\n💡 RECOMMENDATIONS:');
    
    // Recommendations based on findings
    console.log('Based on the patterns found:');
    console.log('1. Tenant Type: Look for "Business Category:" or "Type:" patterns');
    console.log('2. Monthly Rent: Multiple patterns available, need flexible matching');
    console.log('3. Monthly Service: Found in rent/service sections, need context-aware extraction');
    console.log('4. Deposits: Current patterns work but may need backup alternatives');
    console.log('5. Other Service Charges: Various utility charges available, need comprehensive extraction');
    
    console.log('\n🎯 NEXT STEPS:');
    console.log('1. Update extraction patterns based on successful matches found above');
    console.log('2. Add context-aware matching for similar but not identical terms');
    console.log('3. Implement backup patterns for each field type');
    console.log('4. Test comparison logic for flexible matching');
    
    return {
        rawTextAnalyzed: true,
        patternsFound: {
            tenantType: businessCategoryIndex !== -1,
            rentAmount: feeIndex !== -1,
            deposits: depositIndex !== -1
        }
    };
}

if (require.main === module) {
    try {
        const result = testLOFieldExtractionDebug();
        console.log(`\n🏆 Debug Analysis Complete - Ready for pattern updates`);
    } catch (error) {
        console.error('💥 Debug test failed:', error);
        process.exit(1);
    }
}

module.exports = { testLOFieldExtractionDebug };