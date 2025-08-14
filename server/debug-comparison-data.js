// Debug script to trace data flow from extraction to comparison

async function debugComparisonData() {
    console.log('🔍 DEBUGGING COMPARISON DATA FLOW');
    console.log('='.repeat(70));
    
    // Import the sequential processor
    let SequentialProcessor;
    try {
        const module = await import('./sequentialProcessor.js');
        SequentialProcessor = module.default;
        console.log('✅ Successfully imported SequentialProcessor');
    } catch (error) {
        console.error('❌ Failed to import SequentialProcessor:', error.message);
        return;
    }

    // Load raw text files
    const fs = require('fs');
    const pdfRawPath = '/Users/harveygunjarueg/my-vision-app Cluade Fix/server/permanent_fixed_LO_pdf_raw_text.txt';
    const webRawPath = '/Users/harveygunjarueg/my-vision-app Cluade Fix/server/permanent_fixed_LO_web_raw_text.txt';
    
    let pdfRawText = '';
    let webRawText = '';
    
    try {
        pdfRawText = fs.readFileSync(pdfRawPath, 'utf8');
        webRawText = fs.readFileSync(webRawPath, 'utf8');
        console.log(`✅ Loaded PDF raw text: ${pdfRawText.length} characters`);
        console.log(`✅ Loaded Web raw text: ${webRawText.length} characters`);
    } catch (error) {
        console.error(`❌ Failed to load raw text files: ${error.message}`);
        return;
    }

    // Initialize processor
    const sequentialProcessor = new SequentialProcessor();
    const contractType = 'permanent_fixed';
    
    // STEP 1: Extract PDF data
    console.log('\n🔍 STEP 1: PDF Data Extraction');
    console.log('='.repeat(50));
    
    let pdfData = {};
    try {
        pdfData = await sequentialProcessor.processSequential(pdfRawText, contractType, 'pdf');
        console.log(`PDF Extraction: ${Object.keys(pdfData).length} fields extracted`);
    } catch (error) {
        console.error('❌ PDF extraction failed:', error.message);
        return;
    }
    
    // STEP 2: Extract Web data  
    console.log('\n🌐 STEP 2: Web Data Extraction');
    console.log('='.repeat(50));
    
    let webData = {};
    try {
        webData = await sequentialProcessor.processSequential(webRawText, contractType, 'web');
        console.log(`Web Extraction: ${Object.keys(webData).length} fields extracted`);
    } catch (error) {
        console.error('❌ Web extraction failed:', error.message);
        return;
    }

    // STEP 3: Check specific problematic fields
    console.log('\n📊 STEP 3: Check Problematic Fields in Extracted Data');
    console.log('='.repeat(60));
    
    const problematicFields = [
        'Total Rent Deposits',
        'Total Service Deposits', 
        'Other service charge before tax (Common area)',
        'Year 1 : Monthly Amount of rent',
        'Year 1 : Monthly Amount of service'
    ];
    
    console.log('PDF Data:');
    problematicFields.forEach(field => {
        const value = pdfData[field];
        const isNull = value === null || value === undefined || value === 'NULL' || value === 'null';
        const status = isNull ? '❌ NULL' : '✅ HAS VALUE';
        console.log(`  ${status} ${field}: "${value}"`);
    });
    
    console.log('\nWeb Data:');
    problematicFields.forEach(field => {
        const value = webData[field];
        const isNull = value === null || value === undefined || value === 'NULL' || value === 'null';
        const status = isNull ? '❌ NULL' : '✅ HAS VALUE';
        console.log(`  ${status} ${field}: "${value}"`);
    });

    // STEP 4: Run the actual comparison process
    console.log('\n⚖️  STEP 4: Run Comparison Process');
    console.log('='.repeat(50));
    
    let comparisonResult = [];
    try {
        comparisonResult = await sequentialProcessor.processComparison(pdfData, webData, contractType, 'LO2505/00075');
        console.log(`✅ Comparison completed: ${comparisonResult.length} comparisons`);
    } catch (error) {
        console.error('❌ Comparison failed:', error.message);
        return;
    }

    // STEP 5: Find the problematic comparisons
    console.log('\n🔍 STEP 5: Analyze Problematic Comparisons');
    console.log('='.repeat(60));
    
    const problematicComparisons = comparisonResult.filter(comp => 
        problematicFields.some(field => comp.field === field)
    );
    
    problematicComparisons.forEach(comp => {
        console.log(`\n${comp.match ? '✅' : '❌'} ${comp.field}:`);
        console.log(`  PDF: "${comp.pdf}"`);
        console.log(`  Web: "${comp.web}"`);
        console.log(`  Reason: ${comp.reason}`);
        
        // Check if PDF data actually has the value but comparison shows NULL
        const actualPdfValue = pdfData[comp.field];
        if (actualPdfValue && actualPdfValue !== 'NULL' && comp.pdf === 'NULL') {
            console.log(`  🚨 DATA MISMATCH FOUND!`);
            console.log(`     Extracted PDF has: "${actualPdfValue}"`);
            console.log(`     But comparison sees: "${comp.pdf}"`);
            console.log(`     This suggests data is lost between extraction and comparison!`);
        }
    });

    // STEP 6: Check for field name mismatches
    console.log('\n🔍 STEP 6: Check for Field Name Mismatches');
    console.log('='.repeat(60));
    
    // Look for similar field names that might be causing confusion
    const pdfFieldNames = Object.keys(pdfData);
    const webFieldNames = Object.keys(webData);
    
    console.log('\nFields containing "Deposit" in PDF:');
    pdfFieldNames.filter(f => f.toLowerCase().includes('deposit')).forEach(field => {
        console.log(`  "${field}": "${pdfData[field]}"`);
    });
    
    console.log('\nFields containing "Deposit" in Web:');
    webFieldNames.filter(f => f.toLowerCase().includes('deposit')).forEach(field => {
        console.log(`  "${field}": "${webData[field]}"`);
    });

    // STEP 7: Simulate what should be passed to comparison
    console.log('\n🎯 STEP 7: What Should Be Passed to Comparison');
    console.log('='.repeat(60));
    
    console.log('\nExpected comparison data:');
    problematicFields.forEach(field => {
        const pdfVal = pdfData[field];
        const webVal = webData[field];
        console.log(`${field}:`);
        console.log(`  PDF should pass: "${pdfVal}"`);
        console.log(`  Web should pass: "${webVal}"`);
        
        if (pdfVal && pdfVal !== 'NULL' && webVal && webVal !== 'NULL') {
            console.log(`  Expected result: ✅ MATCH (both have values)`);
        } else if (pdfVal && pdfVal !== 'NULL' && (!webVal || webVal === 'NULL')) {
            console.log(`  Expected result: ❌ MISMATCH (PDF has value, Web NULL)`);
        } else if ((!pdfVal || pdfVal === 'NULL') && webVal && webVal !== 'NULL') {
            console.log(`  Expected result: ❌ MISMATCH (PDF NULL, Web has value)`);
        } else {
            console.log(`  Expected result: ✅ MATCH (both NULL)`);
        }
    });

    return {
        pdfData,
        webData,
        comparisonResult,
        problematicComparisons
    };
}

if (require.main === module) {
    debugComparisonData()
        .then(result => {
            console.log('\n🏆 COMPARISON DATA DEBUG COMPLETE');
            console.log('Check the output above for data flow issues!');
        })
        .catch(error => {
            console.error('💥 Debug failed:', error.message);
            console.error(error.stack);
            process.exit(1);
        });
}

module.exports = { debugComparisonData };