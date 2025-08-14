const fs = require('fs');

// Diagnose the data mismatch between backend extraction and frontend display

async function diagnoseDataMismatch() {
    console.log('🔍 DIAGNOSING DATA MISMATCH ISSUE');
    console.log('='.repeat(70));
    console.log('Backend logs show correct extraction, but frontend shows NULL values');
    console.log('Let\'s trace the data flow...\n');

    // Import the sequential processor to test actual extraction
    let SequentialProcessor;
    try {
        const module = await import('./sequentialProcessor.js');
        SequentialProcessor = module.default;
        console.log('✅ Successfully imported SequentialProcessor');
    } catch (error) {
        console.error('❌ Failed to import SequentialProcessor:', error.message);
        return;
    }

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

    // Initialize processor and extract data
    const sequentialProcessor = new SequentialProcessor();
    const contractType = 'permanent_fixed';
    
    console.log('\n🔍 STEP 1: Extract PDF Data (Backend Processing)');
    console.log('='.repeat(50));
    
    let pdfData = {};
    try {
        pdfData = await sequentialProcessor.processSequential(pdfRawText, contractType, 'pdf');
        console.log(`Extracted ${Object.keys(pdfData).length} fields from PDF`);
    } catch (error) {
        console.error('❌ PDF extraction failed:', error.message);
        return;
    }

    // Focus on the problematic fields
    const problematicFields = [
        'Year 1 : Monthly Amount of rent',
        'Year 1 : Monthly Amount of service', 
        'Lease Type',
        'Total Rent Deposits',
        'Total Service Deposits'
    ];

    console.log('\n📊 EXTRACTED FIELD VALUES:');
    problematicFields.forEach(field => {
        const value = pdfData[field];
        const isNull = value === null || value === undefined || value === 'NULL' || value === 'null';
        const status = isNull ? '❌ NULL' : '✅ HAS VALUE';
        console.log(`${status} ${field}: "${value}"`);
    });

    // Check if there are alternative field names
    console.log('\n🔍 CHECKING FOR ALTERNATIVE FIELD NAMES:');
    const allFields = Object.keys(pdfData);
    
    // Look for fields containing "rent" or "service"
    const rentFields = allFields.filter(field => field.toLowerCase().includes('rent'));
    const serviceFields = allFields.filter(field => field.toLowerCase().includes('service'));
    
    console.log('\nFields containing "rent":');
    rentFields.forEach(field => {
        console.log(`  - "${field}": "${pdfData[field]}"`);
    });
    
    console.log('\nFields containing "service":');
    serviceFields.forEach(field => {
        console.log(`  - "${field}": "${pdfData[field]}"`);
    });

    // Check for Monthly rental/service rate fields
    const monthlyFields = allFields.filter(field => field.toLowerCase().includes('monthly'));
    console.log('\nFields containing "monthly":');
    monthlyFields.forEach(field => {
        console.log(`  - "${field}": "${pdfData[field]}"`);
    });

    // Simulate what might be saved to database
    console.log('\n💾 SIMULATE DATABASE SAVE:');
    console.log('This is what would be saved to Firebase/database:');
    
    const keyFieldsToSave = {};
    problematicFields.forEach(field => {
        keyFieldsToSave[field] = pdfData[field];
    });
    
    console.log(JSON.stringify(keyFieldsToSave, null, 2));

    // Check if frontend might be looking for different field names
    console.log('\n🖥️  FRONTEND FIELD NAME CHECK:');
    console.log('Frontend might be looking for these exact field names:');
    
    const frontendExpectedFields = [
        'Year 1 : Monthly Amount of rent',
        'Year 1 : Monthly Amount of service',
        'Monthly rental rate',
        'Monthly Service Rate'
    ];
    
    frontendExpectedFields.forEach(field => {
        const value = pdfData[field];
        const found = value !== undefined && value !== null;
        const status = found ? '✅ FOUND' : '❌ NOT FOUND';
        console.log(`${status} "${field}": "${value}"`);
    });

    // Check comparison logic simulation
    console.log('\n⚖️  SIMULATE COMPARISON LOGIC:');
    console.log('What comparison would see:');
    
    const pdfRentAmount = pdfData['Year 1 : Monthly Amount of rent'];
    const pdfServiceAmount = pdfData['Year 1 : Monthly Amount of service'];
    const pdfRentalRate = pdfData['Monthly rental rate'];
    const pdfServiceRate = pdfData['Monthly Service Rate'];
    
    console.log('\nPDF Values for comparison:');
    console.log(`  Year 1 Monthly Rent: "${pdfRentAmount}"`);
    console.log(`  Year 1 Monthly Service: "${pdfServiceAmount}"`);
    console.log(`  Monthly Rental Rate: "${pdfRentalRate}"`);
    console.log(`  Monthly Service Rate: "${pdfServiceRate}"`);

    // Check if the issue is in field mapping
    console.log('\n🔄 FIELD MAPPING ANALYSIS:');
    if (!pdfRentAmount || pdfRentAmount === 'NULL') {
        if (pdfRentalRate && pdfRentalRate !== 'NULL') {
            console.log('💡 ISSUE FOUND: Year 1 Monthly Rent is NULL, but Monthly Rental Rate has value!');
            console.log('   This suggests the extraction is putting the value in the wrong field.');
        }
    }
    
    if (!pdfServiceAmount || pdfServiceAmount === 'NULL') {
        if (pdfServiceRate && pdfServiceRate !== 'NULL') {
            console.log('💡 ISSUE FOUND: Year 1 Monthly Service is NULL, but Monthly Service Rate has value!');
            console.log('   This suggests the extraction is putting the value in the wrong field.');
        }
    }

    // Provide recommendations
    console.log('\n🎯 DIAGNOSIS RESULTS:');
    const hasRentValue = pdfRentAmount && pdfRentAmount !== 'NULL';
    const hasServiceValue = pdfServiceAmount && pdfServiceAmount !== 'NULL';
    
    if (hasRentValue && hasServiceValue) {
        console.log('✅ Backend extraction is working correctly!');
        console.log('❓ Issue might be:');
        console.log('   1. Frontend caching old data');
        console.log('   2. Database not updated with new extraction');
        console.log('   3. Different processing path used by frontend');
        console.log('   4. Field name mismatch in comparison logic');
    } else {
        console.log('❌ Backend extraction has issues:');
        if (!hasRentValue) {
            console.log('   - Year 1 Monthly Rent not extracted correctly');
        }
        if (!hasServiceValue) {
            console.log('   - Year 1 Monthly Service not extracted correctly');
        }
        
        console.log('\n💡 RECOMMENDATIONS:');
        console.log('   1. Check lease_terms.txt prompt patterns');
        console.log('   2. Verify field names in extraction logic');
        console.log('   3. Look at Gemini response patterns');
    }

    return {
        extractedCorrectly: hasRentValue && hasServiceValue,
        pdfData: keyFieldsToSave,
        allFields: Object.keys(pdfData).length
    };
}

if (require.main === module) {
    diagnoseDataMismatch()
        .then(result => {
            console.log('\n🏆 DIAGNOSIS COMPLETE');
            if (result.extractedCorrectly) {
                console.log('✅ Backend extraction is working - issue is elsewhere in the pipeline');
            } else {
                console.log('❌ Backend extraction needs fixing');
            }
        })
        .catch(error => {
            console.error('💥 Diagnosis failed:', error.message);
            process.exit(1);
        });
}

module.exports = { diagnoseDataMismatch };