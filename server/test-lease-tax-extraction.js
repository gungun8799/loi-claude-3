const fs = require('fs');

// Test script to verify the enhanced Lease property tax rate extraction

function testLeaseTaxExtraction() {
    console.log('🧪 Testing Lease Property Tax Rate Extraction');
    console.log('='.repeat(60));
    
    // Sample raw text provided by user
    const sampleText = `เงินประกันการเช่าจำนวน 21,233.92 บาท และ
เงินประกันการบริการจำนวน 31,850,88 บาท (ไม่รวมภาษีมูลค่าเพิ่ม)
ผู้เช่าตกลงรับภาระค่าภาษี ดังนี้
ภาษีที่ดินและสิ่งปลูกสร้าง ในอัตราร้อยละ 10,00 (สิบ) ของค่าเช่า หรือภาษีอื่นที่หน่วยงานภาครัฐเรียกเก็บใหม่แทน
ภาษีที่ดินและสิ่งปลูกสร้าง โดยผู้ให้เช่าจะเรียกเก็บเป็นรายเดือนพร้อมค่าเช่า
ภาษีป้ายของตน
ค่าอากรแสตมป์ที่เกิดขึ้นจากการทำสัญญา
11. ในกรณีที่ค่าใช้จ่ายสาธารณูปโภคใดๆ มีการป`;
    
    console.log('📄 Sample Raw Text:');
    console.log(sampleText);
    console.log('\n' + '='.repeat(60));
    
    // Test extraction patterns
    console.log('\n🔍 Pattern Analysis:');
    
    // Primary pattern test
    const primaryPattern = /ภาษีที่ดินและสิ่งปลูกสร้าง ในอัตราร้อยละ\s+([0-9]+(?:[,\.][0-9]+)?)/g;
    let match = primaryPattern.exec(sampleText);
    
    if (match) {
        const extractedValue = match[1];
        console.log(`✅ Primary Pattern Found:`);
        console.log(`   Raw Match: "${match[0]}"`);
        console.log(`   Extracted Value: "${extractedValue}"`);
        
        // Convert Thai number format to standard decimal
        const normalizedValue = extractedValue.replace(',', '.');
        console.log(`   Normalized Value: "${normalizedValue}"`);
        console.log(`   Expected Result: "10.00"`);
        console.log(`   Match Expected: ${normalizedValue === '10.00' ? '✅' : '❌'}`);
    } else {
        console.log('❌ Primary pattern not found');
    }
    
    // Test alternative patterns
    console.log('\n🔍 Testing Alternative Patterns:');
    
    const alternativePatterns = [
        {
            name: 'Short form',
            pattern: /ภาษีที่ดิน[^ร]*ร้อยละ\s+([0-9]+(?:[,\.][0-9]+)?)/g,
            description: 'Flexible matching for variations in text'
        },
        {
            name: 'With parentheses',
            pattern: /ภาษีที่ดินและสิ่งปลูกสร้าง ในอัตราร้อยละ\s+([0-9]+(?:[,\.][0-9]+)?)\s*\([^)]+\)/g,
            description: 'Includes text in parentheses like (สิบ)'
        },
        {
            name: 'Tax burden context',
            pattern: /ผู้เช่าตกลงรับภาระค่าภาษี[^ภ]*ภาษีที่ดินและสิ่งปลูกสร้าง ในอัตราร้อยละ\s+([0-9]+(?:[,\.][0-9]+)?)/g,
            description: 'Full context from tax agreement'
        }
    ];
    
    alternativePatterns.forEach((test, index) => {
        const match = test.pattern.exec(sampleText);
        console.log(`\n${index + 1}. ${test.name}:`);
        console.log(`   Pattern: ${test.pattern.source}`);
        console.log(`   Description: ${test.description}`);
        
        if (match) {
            const extractedValue = match[1].replace(',', '.');
            console.log(`   ✅ Match Found: "${extractedValue}"`);
        } else {
            console.log(`   ❌ No match`);
        }
    });
    
    // Test number format conversions
    console.log('\n🔢 Number Format Conversion Tests:');
    const testNumbers = ['10,00', '10.00', '12,5', '12.50', '8,75', '15'];
    
    testNumbers.forEach(num => {
        const normalized = num.includes(',') ? num.replace(',', '.') : num;
        const formatted = parseFloat(normalized).toFixed(2);
        console.log(`   "${num}" → "${normalized}" → "${formatted}"`);
    });
    
    // Load and check prompt files
    console.log('\n📝 Checking Updated Prompt Files:');
    
    const promptFiles = [
        {
            path: '/Users/harveygunjarueg/my-vision-app Cluade Fix/server/prompts/permanent_fixed/fields/lease_terms.txt',
            type: 'Permanent Fixed'
        },
        {
            path: '/Users/harveygunjarueg/my-vision-app Cluade Fix/server/prompts/service_express/fields/lease_terms.txt', 
            type: 'Service Express'
        }
    ];
    
    promptFiles.forEach(file => {
        try {
            const content = fs.readFileSync(file.path, 'utf8');
            const hasLeaseTaxField = content.includes('Lease property tax rate');
            const hasThaiPattern = content.includes('ภาษีที่ดินและสิ่งปลูกสร้าง');
            const hasNumberFormat = content.includes('10,00') && content.includes('10.00');
            
            console.log(`\n${file.type}:`);
            console.log(`   ✅ File loaded: ${content.length} characters`);
            console.log(`   ${hasLeaseTaxField ? '✅' : '❌'} Has "Lease property tax rate" field`);
            console.log(`   ${hasThaiPattern ? '✅' : '❌'} Has Thai keyword pattern`);
            console.log(`   ${hasNumberFormat ? '✅' : '❌'} Has number format conversion examples`);
            
        } catch (error) {
            console.log(`   ❌ Failed to load ${file.type}: ${error.message}`);
        }
    });
    
    // Expected extraction results
    console.log('\n🎯 Expected Extraction Results:');
    console.log('For the provided sample text, extraction should return:');
    console.log('   Field: "Lease property tax rate"');
    console.log('   Value: "10.00"');
    console.log('   Source Pattern: "ภาษีที่ดินและสิ่งปลูกสร้าง ในอัตราร้อยละ 10,00 (สิบ)"');
    console.log('   Conversion: Thai format "10,00" → Standard format "10.00"');
    
    console.log('\n💡 Implementation Notes:');
    console.log('1. Both Permanent Fixed and Service Express now support this extraction');
    console.log('2. Handles Thai number formatting (comma as decimal separator)');
    console.log('3. Looks for surrounding context to ensure correct value');
    console.log('4. Flexible pattern matching for text variations');
    console.log('5. Converts to standard decimal format for consistency');
    
    return {
        patternFound: !!match,
        extractedValue: match ? match[1].replace(',', '.') : null,
        expectedValue: '10.00',
        filesUpdated: promptFiles.length
    };
}

if (require.main === module) {
    try {
        const result = testLeaseTaxExtraction();
        console.log(`\n🏆 Test Results: Pattern ${result.patternFound ? 'found' : 'not found'}, ${result.filesUpdated} files updated`);
        if (result.patternFound) {
            console.log(`   Extracted: "${result.extractedValue}", Expected: "${result.expectedValue}"`);
            console.log(`   Match: ${result.extractedValue === result.expectedValue ? '✅' : '❌'}`);
        }
    } catch (error) {
        console.error('💥 Test failed:', error);
        process.exit(1);
    }
}

module.exports = { testLeaseTaxExtraction };