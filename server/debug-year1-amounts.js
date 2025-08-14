const fs = require('fs');

// Debug Year 1 Monthly Amount extraction specifically

async function debugYear1Amounts() {
    console.log('🔍 DEBUGGING YEAR 1 MONTHLY AMOUNTS EXTRACTION');
    console.log('='.repeat(70));
    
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
    
    // Check for rent and service amount patterns in raw text
    console.log('\n🔍 STEP 1: Search for Amount Patterns in Raw Text');
    console.log('='.repeat(60));
    
    const amountPatterns = [
        { name: 'Thai rent pattern', regex: /ค่าเช่า\s*([0-9,\.]+)/g },
        { name: 'Thai service pattern', regex: /ค่าบริการ\s*([0-9,\.]+)/g },
        { name: 'Monthly rent pattern', regex: /([0-9,\.]+)\s*บาทต่อเดือน/g },
        { name: '5308.48 amount', regex: /5,?308\.48/g },
        { name: '7962.72 amount', regex: /7,?962\.72/g }
    ];
    
    amountPatterns.forEach(pattern => {
        const matches = [...pdfRawText.matchAll(pattern.regex)];
        console.log(`${pattern.name}:`);
        if (matches.length > 0) {
            matches.slice(0, 3).forEach((match, i) => {
                console.log(`  ✅ ${i + 1}. "${match[0]}" → amount: "${match[1] || match[0]}"`);
            });
        } else {
            console.log(`  ❌ No matches found`);
        }
    });
    
    // Test the actual lease_terms extraction
    console.log('\n🧪 STEP 2: Test Lease Terms Extraction');
    console.log('='.repeat(60));
    
    try {
        // Import sequential processor
        const module = await import('./sequentialProcessor.js');
        const SequentialProcessor = module.default;
        const sequentialProcessor = new SequentialProcessor();
        
        // Load and test the lease_terms prompt specifically
        const leaseTermsPath = '/Users/harveygunjarueg/my-vision-app Cluade Fix/server/prompts/permanent_fixed/fields/lease_terms.txt';
        const leaseTermsTemplate = fs.readFileSync(leaseTermsPath, 'utf8');
        const prompt = `${leaseTermsTemplate}\n\nPDF Content:\n${pdfRawText}`;
        
        console.log('📤 Calling Gemini API for lease terms extraction...');
        const response = await sequentialProcessor.callGeminiWithRetry(prompt);
        
        // Strip think tags and parse
        const cleaned = response.replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
        
        console.log('📄 Raw response excerpt:', cleaned.substring(0, 400) + '...');
        
        try {
            const parsed = JSON.parse(cleaned);
            
            // Check specific Year 1 fields
            const year1Rent = parsed['Year 1 : Monthly Amount of rent'];
            const year1Service = parsed['Year 1 : Monthly Amount of service'];
            const leaseType = parsed['Lease Type'];
            
            console.log('\n📊 EXTRACTED YEAR 1 FIELDS:');
            console.log(`✅ Lease Type: "${leaseType}"`);
            console.log(`${year1Rent ? '✅' : '❌'} Year 1 Monthly Rent: "${year1Rent}"`);
            console.log(`${year1Service ? '✅' : '❌'} Year 1 Monthly Service: "${year1Service}"`);
            
            // Check for alternative field names that might have the values
            const alternativeFields = [
                'Monthly rental rate',
                'Monthly Service Rate',
                'Monthly Rental Rate',
                'Net Rent (p.m.)'
            ];
            
            console.log('\n🔍 ALTERNATIVE FIELDS:');
            alternativeFields.forEach(field => {
                const value = parsed[field];
                if (value) {
                    console.log(`✅ ${field}: "${value}"`);
                }
            });
            
            // If Year 1 amounts are NULL but alternatives have values, we found the issue
            if (!year1Rent && parsed['Monthly rental rate']) {
                console.log('\n🚨 ISSUE IDENTIFIED:');
                console.log(`   Year 1 rent is NULL but "Monthly rental rate" has: "${parsed['Monthly rental rate']}"`);
                console.log('   → The extraction logic may not be populating Year 1 fields from basic amounts');
            }
            
            if (!year1Service && parsed['Monthly Service Rate']) {
                console.log('\n🚨 ISSUE IDENTIFIED:');
                console.log(`   Year 1 service is NULL but "Monthly Service Rate" has: "${parsed['Monthly Service Rate']}"`);
                console.log('   → The extraction logic may not be populating Year 1 fields from basic amounts');
            }
            
            return {
                year1Rent,
                year1Service,
                monthlyRentalRate: parsed['Monthly rental rate'],
                monthlyServiceRate: parsed['Monthly Service Rate']
            };
            
        } catch (parseError) {
            console.log('❌ Could not parse response as JSON');
            console.log('Error:', parseError.message);
            console.log('Raw response:', cleaned.substring(0, 500));
            return null;
        }
        
    } catch (error) {
        console.error('❌ Extraction test failed:', error.message);
        return null;
    }
}

// Test with full sequential processing to compare
async function testFullSequentialProcessing() {
    console.log('\n🔄 STEP 3: Test Full Sequential Processing');
    console.log('='.repeat(60));
    
    try {
        const module = await import('./sequentialProcessor.js');
        const SequentialProcessor = module.default;
        const sequentialProcessor = new SequentialProcessor();
        
        const pdfRawPath = '/Users/harveygunjarueg/my-vision-app Cluade Fix/server/permanent_fixed_LO_pdf_raw_text.txt';
        const pdfRawText = fs.readFileSync(pdfRawPath, 'utf8');
        
        console.log('📤 Running full sequential processing...');
        const fullResult = await sequentialProcessor.processSequential(pdfRawText, 'permanent_fixed', 'pdf');
        
        console.log(`📊 Full processing extracted ${Object.keys(fullResult).length} fields`);
        
        // Check Year 1 fields in full processing
        const year1Rent = fullResult['Year 1 : Monthly Amount of rent'];
        const year1Service = fullResult['Year 1 : Monthly Amount of service'];
        
        console.log('\n📊 FULL PROCESSING YEAR 1 RESULTS:');
        console.log(`${year1Rent && year1Rent !== 'NULL' ? '✅' : '❌'} Year 1 Monthly Rent: "${year1Rent}"`);
        console.log(`${year1Service && year1Service !== 'NULL' ? '✅' : '❌'} Year 1 Monthly Service: "${year1Service}"`);
        
        return fullResult;
        
    } catch (error) {
        console.error('❌ Full sequential processing failed:', error.message);
        return null;
    }
}

async function runDebugSuite() {
    const leaseTermsResult = await debugYear1Amounts();
    const fullResult = await testFullSequentialProcessing();
    
    console.log('\n🎯 DIAGNOSIS SUMMARY:');
    console.log('='.repeat(60));
    
    if (leaseTermsResult && fullResult) {
        const leaseTermsHasYear1 = leaseTermsResult.year1Rent && leaseTermsResult.year1Service;
        const fullHasYear1 = fullResult['Year 1 : Monthly Amount of rent'] && fullResult['Year 1 : Monthly Amount of service'];
        
        console.log(`Lease terms extraction alone: ${leaseTermsHasYear1 ? '✅ HAS Year 1 amounts' : '❌ Missing Year 1 amounts'}`);
        console.log(`Full sequential processing: ${fullHasYear1 ? '✅ HAS Year 1 amounts' : '❌ Missing Year 1 amounts'}`);
        
        if (!leaseTermsHasYear1 && !fullHasYear1) {
            console.log('\n💡 ROOT CAUSE: lease_terms.txt prompt not extracting Year 1 amounts correctly');
            console.log('   The prompt patterns need to be fixed to populate Year 1 fields');
        } else if (leaseTermsHasYear1 && !fullHasYear1) {
            console.log('\n💡 ROOT CAUSE: Sequential processing is overriding correct values');
            console.log('   Later processing steps might be setting Year 1 fields to NULL');
        } else if (!leaseTermsHasYear1 && fullHasYear1) {
            console.log('\n💡 INFO: Full processing fixes the issue somehow');
        }
        
        // Check if basic amounts are being extracted but Year 1 not populated
        if (leaseTermsResult.monthlyRentalRate && !leaseTermsResult.year1Rent) {
            console.log('\n🔧 SPECIFIC ISSUE: Basic rent amount extracted but not copied to Year 1');
            console.log('   → Need to add logic to populate Year 1 from basic amounts');
        }
    }
    
    console.log('\n🛠️  NEXT ACTIONS:');
    console.log('1. Check lease_terms.txt prompt patterns for Year 1 amount extraction');
    console.log('2. Ensure basic amounts are being copied to Year 1 fields');
    console.log('3. Verify no later processing steps override Year 1 values');
}

if (require.main === module) {
    runDebugSuite()
        .then(() => {
            console.log('\n🏆 YEAR 1 AMOUNTS DEBUG COMPLETE');
        })
        .catch(error => {
            console.error('💥 Debug failed:', error.message);
            console.error(error.stack);
            process.exit(1);
        });
}

module.exports = { debugYear1Amounts };