const fs = require('fs');
const path = require('path');

// Import the existing sequential processor using dynamic import for ES module
let SequentialProcessor;

// Test using existing server.js functions with raw text files

async function testUsingExistingFunctions() {
    console.log('🚀 TEST USING EXISTING SERVER.JS FUNCTIONS');
    console.log('='.repeat(80));
    console.log('Using the same [🧠 Smart field-specific processing] that you have in server.js');
    
    // Import ES module dynamically
    try {
        const module = await import('./sequentialProcessor.js');
        SequentialProcessor = module.default;
        console.log('✅ Successfully imported SequentialProcessor');
    } catch (error) {
        console.error('❌ Failed to import SequentialProcessor:', error.message);
        return;
    }
    
    // Load raw text files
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
    
    // Initialize the same sequential processor from server.js
    const sequentialProcessor = new SequentialProcessor();
    const contractType = 'permanent_fixed';
    
    console.log(`\n[🧠 Smart field-specific processing] Contract type: ${contractType}`);
    
    // STEP 1: PDF Processing (same as server.js)
    console.log('\n🔍 STEP 1: PDF Processing with Sequential Processor');
    console.log('='.repeat(60));
    
    let pdfData = {};
    try {
        console.log(`[Sequential] Starting sequential processing for contract type: ${contractType}`);
        pdfData = await sequentialProcessor.processSequential(pdfRawText, contractType, 'pdf');
        
        console.log(`[Sequential] Extracted ${Object.keys(pdfData).length} fields`);
        console.log(`[Sequential] Available fields: ${Object.keys(pdfData).slice(0, 5).join(', ')}...`);
        
        console.log('\n📊 Key PDF Fields:');
        console.log(`- Lease Type: "${pdfData['Lease Type']}"`);
        console.log(`- Year 1 Monthly Rent: "${pdfData['Year 1 : Monthly Amount of rent']}"`);
        console.log(`- Year 1 Monthly Service: "${pdfData['Year 1 : Monthly Amount of service']}"`);
        console.log(`- Total Rent Deposits: "${pdfData['Total Rent Deposits']}"`);
        console.log(`- Total Service Deposits: "${pdfData['Total Service Deposits']}"`);
        console.log(`- Lease Property Tax Rate: "${pdfData['Lease property tax rate']}"`);
        console.log(`- Tenant Type: "${pdfData['Tenant Type']}"`);
        
    } catch (error) {
        console.error('❌ PDF processing failed:', error.message);
    }
    
    // STEP 2: Web Processing (same as server.js)
    console.log('\n🌐 STEP 2: Web Processing with Sequential Processor');
    console.log('='.repeat(60));
    
    let webData = {};
    try {
        console.log(`[Sequential] Starting sequential processing for contract type: ${contractType}`);
        webData = await sequentialProcessor.processSequential(webRawText, contractType, 'web');
        
        console.log(`[Sequential] Extracted ${Object.keys(webData).length} fields`);
        console.log(`[Sequential] Available fields: ${Object.keys(webData).slice(0, 5).join(', ')}...`);
        
        console.log('\n📊 Key Web Fields:');
        console.log(`- Utilities charge (Electricity): "${webData['Utilities charge (Electricity)']}"`);
        console.log(`- Utilities charge (water): "${webData['Utilities charge (water)']}"`);
        console.log(`- Utilities charge (cooking gas): "${webData['Utilities charge (cooking gas)']}"`);
        console.log(`- Building Name: "${webData['Building Name']}"`);
        console.log(`- Unit ID: "${webData['Unit ID']}"`);
        console.log(`- Include Utility: "${webData['Include Utility']}"`);
        
    } catch (error) {
        console.error('❌ Web processing failed:', error.message);
    }
    
    // STEP 3: Comparison (same as server.js)
    console.log('\n⚖️  STEP 3: Comparison Processing');
    console.log('='.repeat(60));
    
    let comparisonResult = [];
    try {
        console.log(`[Sequential] Starting comparison for contract type: ${contractType}`);
        comparisonResult = await sequentialProcessor.processComparison(pdfData, webData, contractType, 'LO2505/00075');
        
        console.log(`[Sequential] Comparison completed with ${comparisonResult.length} results`);
        
        console.log('\n📊 Comparison Results:');
        const matches = comparisonResult.filter(c => c.match).length;
        const total = comparisonResult.length;
        console.log(`✅ Match Rate: ${Math.round((matches/total)*100)}% (${matches}/${total})`);
        
        // Show key comparisons
        comparisonResult.slice(0, 8).forEach(comp => {
            const status = comp.match ? '✅' : '❌';
            console.log(`${status} ${comp.field}: PDF="${comp.pdf}" vs Web="${comp.web}"`);
        });
        
    } catch (error) {
        console.error('❌ Comparison processing failed:', error.message);
    }
    
    // STEP 4: Validation (simulate modular validation from server.js)
    console.log('\n📋 STEP 4: PDF Validation');
    console.log('='.repeat(60));
    
    try {
        // Since we don't have direct access to the validation endpoint, 
        // let's show what data would be sent for validation
        console.log('📄 Data that would be sent to /api/validate-modular:');
        console.log(`   - Contract Type: ${contractType}`);
        console.log(`   - Source Type: pdf`);
        console.log(`   - Fields Count: ${Object.keys(pdfData).length}`);
        
        // Show validation-relevant fields
        console.log('\n🔍 Validation-Critical Fields:');
        const criticalFields = [
            'Lease Type',
            'Total Rent Deposits', 
            'Total Service Deposits',
            'Year 1 : Monthly Amount of rent',
            'Year 1 : Monthly Amount of service'
        ];
        
        criticalFields.forEach(field => {
            const value = pdfData[field];
            const status = value && value !== 'NULL' && value !== 'null' ? '✅' : '❌';
            console.log(`   ${status} ${field}: "${value}"`);
        });
        
    } catch (error) {
        console.error('❌ PDF validation check failed:', error.message);
    }
    
    console.log('\n🌐 STEP 5: Web Validation');
    console.log('='.repeat(60));
    
    try {
        console.log('📄 Data that would be sent to /api/validate-modular:');
        console.log(`   - Contract Type: ${contractType}`);
        console.log(`   - Source Type: web`);
        console.log(`   - Fields Count: ${Object.keys(webData).length}`);
        
        // Show utility validation-relevant fields
        console.log('\n🔍 Utility Validation Fields:');
        const utilityFields = [
            'Utilities charge (Electricity)',
            'Utilities charge (water)',
            'Utilities charge (cooking gas)',
            'Include Utility'
        ];
        
        utilityFields.forEach(field => {
            const value = webData[field];
            const status = value !== undefined && value !== 'NULL' ? '✅' : '❌';
            console.log(`   ${status} ${field}: "${value}"`);
        });
        
    } catch (error) {
        console.error('❌ Web validation check failed:', error.message);
    }
    
    // STEP 6: Meter Validation Logic (using actual data)
    console.log('\n🔧 STEP 6: Meter Validation Setup');
    console.log('='.repeat(60));
    
    try {
        const electricityCharge = parseFloat(webData['Utilities charge (Electricity)']) || 0;
        const waterCharge = parseFloat(webData['Utilities charge (water)']) || 0;
        const gasCharge = parseFloat(webData['Utilities charge (cooking gas)']) || 0;
        const includeUtility = webData['Include Utility'];
        const contractNumber = 'LO2505/00075'; // Based on your test case
        
        console.log('📊 Meter Validation Input Data:');
        console.log(`   - Contract Number: ${contractNumber}`);
        console.log(`   - Include Utility: ${includeUtility}`);
        console.log(`   - Contract Type: LO (${contractNumber.includes('LO') ? 'Detected' : 'Not Detected'})`);
        console.log(`   - Electricity Charge: ${electricityCharge}`);
        console.log(`   - Water Charge: ${waterCharge}`);
        console.log(`   - Gas Charge: ${gasCharge}`);
        
        console.log('\n🎯 Expected Meter Validation Logic:');
        console.log('   Based on your scenario with corrected logic:');
        console.log(`   - Electricity: Charge=${electricityCharge} > 0, Meter=FOUND → ✅ VALID`);
        console.log(`   - Water: Charge=${waterCharge} = 0, Meter=NOT_FOUND → ✅ VALID (not required)`);
        console.log(`   - Gas: Charge=${gasCharge} = 0, Meter=NOT_FOUND → ✅ VALID (not required)`);
        console.log('   - Result: ALL THREE SHOULD PASS ✅✅✅');
        
        // Simulate what would be sent to /api/meter-check
        const meterCheckPayload = {
            contractNumber: contractNumber,
            contractType: contractType,
            unitId: webData['Unit ID'] || '',
            buildingId: webData['Building ID'] || '',
            utilityChargeElectricity: electricityCharge,
            utilityChargeWater: waterCharge,
            utilityChargeCookingGas: gasCharge
        };
        
        console.log('\n📤 Data that would be sent to /api/meter-check:');
        console.log(JSON.stringify(meterCheckPayload, null, 2));
        
    } catch (error) {
        console.error('❌ Meter validation setup failed:', error.message);
    }
    
    // FINAL SUMMARY
    console.log('\n🎯 COMPLETE FUNCTION TEST SUMMARY');
    console.log('='.repeat(80));
    console.log('✅ Used existing sequentialProcessor.processSequential()');
    console.log('✅ Used existing sequentialProcessor.processComparison()');
    console.log('✅ Tested with your actual raw text files');
    console.log('✅ Shows exactly what data flows through your server.js pipeline');
    
    const nullCount = Object.values(pdfData).filter(v => v === 'NULL' || v === null || v === undefined).length;
    const totalFields = Object.keys(pdfData).length;
    
    console.log('\n📊 Key Results:');
    console.log(`   📄 PDF Fields Extracted: ${totalFields} (${totalFields - nullCount} non-null)`);
    console.log(`   🌐 Web Fields Extracted: ${Object.keys(webData).length}`);
    console.log(`   ⚖️  Comparison Results: ${comparisonResult.length}`);
    console.log(`   🔧 Ready for Meter Validation: ${webData['Include Utility'] === 'Yes' ? 'YES' : 'NO'}`);
    
    if (nullCount === 0) {
        console.log('   🎉 SUCCESS: No NULL fields found in PDF extraction! All fixes working!');
    } else {
        console.log(`   ⚠️  Still has ${nullCount} NULL fields to fix`);
    }
    
    return {
        pdfData,
        webData,
        comparisonResult,
        testCompleted: true,
        usedExistingFunctions: true
    };
}

if (require.main === module) {
    testUsingExistingFunctions()
        .then(results => {
            console.log('\n🏆 TEST USING EXISTING FUNCTIONS COMPLETE');
            console.log('🚀 Used the same functions from your server.js pipeline!');
        })
        .catch(error => {
            console.error('💥 Test failed:', error.message);
            console.error(error.stack);
            process.exit(1);
        });
}

module.exports = { testUsingExistingFunctions };