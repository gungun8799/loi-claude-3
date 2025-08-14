const fs = require('fs');
const axios = require('axios');

// Test the property tax rate extraction fix

async function testTaxRateFix() {
    console.log('🔍 TESTING PROPERTY TAX RATE EXTRACTION FIX');
    console.log('='.repeat(60));
    
    // Load the PDF raw text
    const pdfRawPath = '/Users/harveygunjarueg/my-vision-app Cluade Fix/server/permanent_fixed_LO_pdf_raw_text.txt';
    let pdfRawText = '';
    
    try {
        pdfRawText = fs.readFileSync(pdfRawPath, 'utf8');
        console.log(`✅ Loaded PDF raw text: ${pdfRawText.length} characters`);
    } catch (error) {
        console.error(`❌ Failed to load PDF raw text: ${error.message}`);
        return;
    }
    
    // Check for tax patterns in the raw text
    console.log('\n🔍 ANALYZING TAX PATTERNS IN RAW TEXT:');
    
    const taxPatterns = [
        /ภาษีที่ดินและสิ่งปลูกสร้าง.*?(\d+[,.]?\d*)/g,
        /อัตราร้อยละ\s*([0-9,\.]+)/g,  
        /ร้อยละ\s*([0-9,\.]+)/g,
        /1\s*0\s*[.,]\s*0\s*0/g
    ];
    
    taxPatterns.forEach((pattern, index) => {
        const matches = [...pdfRawText.matchAll(pattern)];
        if (matches.length > 0) {
            console.log(`✅ Pattern ${index + 1} found ${matches.length} matches:`);
            matches.forEach((match, i) => {
                console.log(`   ${i + 1}. "${match[0]}" → "${match[1] || 'no capture group'}"`);
            });
        } else {
            console.log(`❌ Pattern ${index + 1} found no matches`);
        }
    });
    
    // Look for the specific spaced text mentioned by user
    const spacedTaxText = 'ภ า ษี ที่ ดิ น แ ล ะ สิ่ ง ป ลู ก ส ร้ า ง ใ น อั ต ร า ร้ อ ย ล ะ 1 0 . 0 0';
    const hasSpacedText = pdfRawText.includes(spacedTaxText);
    
    console.log(`\n🎯 CHECKING FOR SPACED TEXT:`);
    console.log(`Expected: "${spacedTaxText}"`);
    console.log(`Found: ${hasSpacedText ? '✅ YES' : '❌ NO'}`);
    
    // Search for any occurrence of "10.00" or "10,00" near tax-related text
    const numberNearTax = /[ภาษี|tax][\s\S]{0,200}(1\s*0\s*[.,]\s*0\s*0|10[.,]00)/gi;
    const taxNumberMatches = [...pdfRawText.matchAll(numberNearTax)];
    
    console.log(`\n🔢 NUMBERS NEAR TAX KEYWORDS:`);
    if (taxNumberMatches.length > 0) {
        taxNumberMatches.forEach((match, i) => {
            console.log(`   ${i + 1}. Context: "${match[0].substring(0, 100)}..."`);
            console.log(`      Number: "${match[1]}"`);
        });
    } else {
        console.log('   ❌ No numbers found near tax keywords');
    }
    
    // Test the actual extraction using the lease_terms prompt
    console.log('\n🧪 TESTING ACTUAL EXTRACTION:');
    
    try {
        // Import sequential processor
        const module = await import('./sequentialProcessor.js');
        const SequentialProcessor = module.default;
        const sequentialProcessor = new SequentialProcessor();
        
        // Extract lease terms specifically
        const leaseTermsPath = '/Users/harveygunjarueg/my-vision-app Cluade Fix/server/prompts/permanent_fixed/fields/lease_terms.txt';
        const leaseTermsTemplate = fs.readFileSync(leaseTermsPath, 'utf8');
        const prompt = `${leaseTermsTemplate}\n\nPDF Content:\n${pdfRawText}`;
        
        console.log('📤 Calling Gemini API with updated prompt...');
        const response = await sequentialProcessor.callGeminiWithRetry(prompt);
        
        // Strip think tags and parse
        const cleaned = response.replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
        
        try {
            const parsed = JSON.parse(cleaned);
            const taxRate = parsed['Lease property tax rate'];
            
            console.log(`✅ Extraction completed`);
            console.log(`📊 Lease property tax rate: "${taxRate}"`);
            
            if (taxRate && taxRate !== 'NULL' && taxRate !== 'null') {
                console.log('🎉 SUCCESS: Property tax rate extracted correctly!');
            } else {
                console.log('❌ STILL FAILING: Property tax rate is still NULL');
                console.log('Raw response excerpt:', cleaned.substring(0, 500));
            }
            
        } catch (parseError) {
            console.log('❌ Could not parse response as JSON');
            console.log('Raw response:', cleaned.substring(0, 300));
        }
        
    } catch (error) {
        console.error('❌ Extraction test failed:', error.message);
    }
    
    console.log('\n💡 RECOMMENDATIONS:');
    console.log('1. If still failing, the pattern needs to be more flexible');
    console.log('2. Consider searching for any number near tax-related Thai text');
    console.log('3. May need to handle OCR spacing artifacts better');
    
    return {
        hasSpacedText,
        taxNumberMatches: taxNumberMatches.length
    };
}

if (require.main === module) {
    testTaxRateFix()
        .then(result => {
            console.log('\n🏆 TAX RATE FIX TEST COMPLETE');
        })
        .catch(error => {
            console.error('💥 Test failed:', error.message);
            process.exit(1);
        });
}

module.exports = { testTaxRateFix };