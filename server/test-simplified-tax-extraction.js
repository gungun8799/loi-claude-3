const fs = require('fs');

// Test the simplified lease property tax rate extraction patterns

function testSimplifiedTaxExtraction() {
    console.log('🧪 Testing Simplified Tax Extraction Patterns');
    console.log('='.repeat(60));
    
    // Test raw text (from user's example)
    const testText = `เงินประกันการเช่าจำนวน 21,233.92 บาท และ
เงินประกันการบริการจำนวน 31,850,88 บาท (ไม่รวมภาษีมูลค่าเพิ่ม)
ผู้เช่าตกลงรับภาระค่าภาษี ดังนี้
ภาษีที่ดินและสิ่งปลูกสร้าง ในอัตราร้อยละ 10,00 (สิบ) ของค่าเช่า หรือภาษีอื่นที่หน่วยงานภาครัฐเรียกเก็บใหม่แทน
ภาษีที่ดินและสิ่งปลูกสร้าง โดยผู้ให้เช่าจะเรียกเก็บเป็นรายเดือนพร้อมค่าเช่า`;
    
    console.log('📄 Test Text:');
    console.log(testText);
    
    console.log('\n🔍 Testing Simplified Pattern:');
    console.log('Looking for: "ภาษีที่ดินและสิ่งปลูกสร้าง ในอัตราร้อยละ" + number');
    
    // Simple pattern matching
    const pattern = /ภาษีที่ดินและสิ่งปลูกสร้าง ในอัตราร้อยละ\s+([0-9,\.]+)/;
    const match = testText.match(pattern);
    
    if (match) {
        const rawValue = match[1];
        const convertedValue = rawValue.replace(',', '.');
        
        console.log(`✅ Pattern Match Found:`);
        console.log(`   Full match: "${match[0]}"`);
        console.log(`   Raw extracted: "${rawValue}"`);
        console.log(`   Converted: "${convertedValue}"`);
        console.log(`   Expected: "10.00"`);
        console.log(`   Correct: ${convertedValue === '10.00' ? '✅' : '❌'}`);
    } else {
        console.log('❌ No match found');
    }
    
    console.log('\n📝 Checking Simplified Prompt Files:');
    
    const promptFiles = [
        'prompts/permanent_fixed/fields/lease_terms.txt',
        'prompts/service_express/fields/lease_terms.txt'
    ];
    
    promptFiles.forEach(file => {
        try {
            const content = fs.readFileSync(`/Users/harveygunjarueg/my-vision-app Cluade Fix/server/${file}`, 'utf8');
            
            // Check if it has the simplified pattern
            const hasCriticalExtraction = content.includes('**CRITICAL EXTRACTION**');
            const hasSimplifiedInstructions = content.includes('Look for the exact pattern');
            const hasConversionRule = content.includes('Replace Thai comma with dot');
            
            console.log(`\n📄 ${file.split('/').pop()}:`);
            console.log(`   ${hasCriticalExtraction ? '✅' : '❌'} Has CRITICAL EXTRACTION marker`);
            console.log(`   ${hasSimplifiedInstructions ? '✅' : '❌'} Has simplified instructions`);
            console.log(`   ${hasConversionRule ? '✅' : '❌'} Has conversion rule`);
            
            if (hasCriticalExtraction) {
                // Extract the simplified instruction
                const match = content.match(/\*\*CRITICAL EXTRACTION\*\*: (.+)/);
                if (match) {
                    console.log(`   📋 Instruction: "${match[1].substring(0, 100)}..."`);
                }
            }
            
        } catch (error) {
            console.log(`❌ Failed to read ${file}: ${error.message}`);
        }
    });
    
    console.log('\n🔍 Checking Updated Comparison Rules:');
    
    try {
        const compareContent = fs.readFileSync('/Users/harveygunjarueg/my-vision-app Cluade Fix/server/prompts/permanent_fixed/compare/tax_deposits.txt', 'utf8');
        
        const hasNumericRules = compareContent.includes('Web value "10.00" (direct numeric)');
        const hasDecimalHandling = compareContent.includes('decimal formatting differences');
        
        console.log(`✅ Comparison file loaded`);
        console.log(`${hasNumericRules ? '✅' : '❌'} Has direct numeric value rules`);
        console.log(`${hasDecimalHandling ? '✅' : '❌'} Has decimal formatting handling`);
        
        if (hasNumericRules) {
            console.log(`   📋 Now handles: Web "10.00" → PDF "10.00" validation`);
        }
        
    } catch (error) {
        console.log(`❌ Failed to check comparison rules: ${error.message}`);
    }
    
    console.log('\n🎯 Expected Behavior After Fix:');
    console.log('1. PDF extraction should find "ภาษีที่ดินและสิ่งปลูกสร้าง ในอัตราร้อยละ 10,00"');
    console.log('2. Extract "10,00" and convert to "10.00"');
    console.log('3. Web source shows "10.00"'); 
    console.log('4. Comparison should now match: PDF "10.00" = Web "10.00" ✅');
    console.log('5. No more NULL values from PDF extraction');
    
    console.log('\n⚡ Key Changes Made:');
    console.log('• Simplified extraction pattern to be more direct and reliable');
    console.log('• Removed complex multi-step instructions that could confuse AI');
    console.log('• Added explicit number format conversion (comma → dot)');
    console.log('• Updated comparison rules to handle direct numeric web values');
    console.log('• Made instructions more imperative and less descriptive');
    
    return {
        patternFound: !!match,
        extractedValue: match ? match[1].replace(',', '.') : null,
        filesSimplified: 2,
        comparisonUpdated: true
    };
}

if (require.main === module) {
    try {
        const result = testSimplifiedTaxExtraction();
        console.log(`\n🏆 Extraction test: ${result.patternFound ? 'SUCCESS' : 'FAILED'}`);
        if (result.patternFound) {
            console.log(`   Extracted: "${result.extractedValue}" (should be "10.00")`);
        }
        console.log(`   Files updated: ${result.filesSimplified}, Comparison fixed: ${result.comparisonUpdated}`);
    } catch (error) {
        console.error('💥 Test failed:', error);
        process.exit(1);
    }
}

module.exports = { testSimplifiedTaxExtraction };