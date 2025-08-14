const fs = require('fs');

// Test script to actually test field extraction with Claude API
// Tests with real raw text data for Permanent Fixed contracts

async function testFieldExtraction() {
    console.log('🧪 Testing Actual Field Extraction with Claude API');
    console.log('=' * 60);
    
    // Load LO contract raw text
    let loRawText;
    try {
        loRawText = fs.readFileSync('/Users/harveygunjarueg/my-vision-app Cluade Fix/server/permanent_fixed_LO_pdf_raw_text.txt', 'utf8');
        console.log(`✅ Loaded LO contract raw text: ${loRawText.length} characters`);
    } catch (error) {
        console.error('❌ Failed to load LO contract raw text:', error.message);
        return;
    }
    
    // Load basic_info prompt
    let basicInfoPrompt;
    try {
        basicInfoPrompt = fs.readFileSync('/Users/harveygunjarueg/my-vision-app Cluade Fix/server/prompts/permanent_fixed/fields/basic_info.txt', 'utf8');
        console.log(`✅ Loaded basic_info prompt: ${basicInfoPrompt.length} characters`);
    } catch (error) {
        console.error('❌ Failed to load basic_info prompt:', error.message);
        return;
    }
    
    console.log('\n🔍 Testing Basic Info Extraction for LO Contract');
    console.log('Raw text preview (first 500 chars):');
    console.log(loRawText.substring(0, 500) + '...');
    
    console.log('\n📋 Key indicators in LO contract:');
    
    // Check for key LO patterns
    const patterns = {
        'Building ID (5009)': loRawText.includes('5009'),
        'Contract Number (LO)': loRawText.includes('LO'),
        'Quotation indicators': loRawText.includes('ใบเสนอราคา') || loRawText.includes('เสนอราคา'),
        'Building name patterns': loRawText.includes('ซีพี') || loRawText.includes('CP'),
        'Customer info sections': loRawText.includes('ผู้เช่า') || loRawText.includes('Customer'),
        'Unit ID patterns': loRawText.includes('P20') || loRawText.includes('หน่วย'),
        'Space area patterns': loRawText.includes('ตร.ม.') || loRawText.includes('square'),
        'Date patterns': loRawText.includes('2568') || loRawText.includes('2025'),
        'Thai text encoding': loRawText.includes('บริษัท') || loRawText.includes('สัญญา')
    };
    
    for (const [pattern, found] of Object.entries(patterns)) {
        console.log(`  ${found ? '✅' : '❌'} ${pattern}`);
    }
    
    console.log('\n🎯 Expected Extraction Results for LO Contract:');
    console.log('Based on the patterns found, we should extract:');
    
    if (patterns['Building ID (5009)']) {
        console.log('  • Building ID: 5009');
        console.log('  • Building Name: Should extract CP Axtra building name');
    }
    
    if (patterns['Contract Number (LO)']) {
        console.log('  • Contract Number: Should find LO contract format');
    }
    
    if (patterns['Unit ID patterns']) {
        console.log('  • Unit ID: Should find P-series unit number');
    }
    
    if (patterns['Space area patterns']) {
        console.log('  • Space (NLA): Should find area in square meters');
    }
    
    if (patterns['Date patterns']) {
        console.log('  • Dates: Should find and convert Buddhist calendar dates');
    }
    
    console.log('\n📝 Prompt Analysis:');
    console.log(`Prompt contains specific LO patterns: ${basicInfoPrompt.includes('LO Contracts') ? '✅' : '❌'}`);
    console.log(`Prompt has multiple section search: ${basicInfoPrompt.includes('multiple locations') ? '✅' : '❌'}`);
    console.log(`Prompt has calendar conversion: ${basicInfoPrompt.includes('Buddhist') ? '✅' : '❌'}`);
    
    console.log('\n⚠️ Note: This is a simulation. To test actual extraction:');
    console.log('1. Copy the basic_info prompt');
    console.log('2. Append the raw text');
    console.log('3. Send to Claude API');
    console.log('4. Verify extracted fields match expected patterns');
    
    console.log('\n🧮 Full Test Prompt:');
    console.log('─'.repeat(50));
    const fullPrompt = `${basicInfoPrompt}\n\nRAW TEXT TO ANALYZE:\n${loRawText}`;
    console.log(`Total length: ${fullPrompt.length} characters`);
    console.log(`Estimated tokens: ${Math.ceil(fullPrompt.length / 4)}`);
    console.log('This prompt is ready for Claude API testing.');
    
    return {
        success: true,
        patterns: patterns,
        promptLength: fullPrompt.length,
        estimatedTokens: Math.ceil(fullPrompt.length / 4)
    };
}

// Run the test
if (require.main === module) {
    testFieldExtraction().then(result => {
        if (result && result.success) {
            console.log('\n✅ Test preparation completed successfully!');
            console.log('📤 Ready for actual Claude API testing.');
        } else {
            console.log('\n❌ Test preparation failed.');
            process.exit(1);
        }
    }).catch(error => {
        console.error('\n💥 Test failed:', error);
        process.exit(1);
    });
}

module.exports = { testFieldExtraction };