/**
 * Test script to run ONLY the comparison function
 * Uses existing extracted PDF and Web field data
 * Bypasses all extraction steps
 */

const axios = require('axios');

// Configuration - Update these with your test data
const TEST_CONFIG = {
  // Your server URL
  serverUrl: 'http://localhost:5001',
  
  // Contract details
  contractNumber: '5095_LO2505_00120', // Replace with your contract number
  contractType: 'permanent_fixed', // or 'service_express'
  
  // Your extracted field data - paste your actual extracted data here
  pdfFields: {
    // Example structure - replace with your actual PDF extracted fields
    "Building Name": "Test Building",
    "Customer Name": "Test Customer",
    "Year 1 : Monthly Amount of rent": "5308.48",
    "Year 1 : Monthly Amount of service": "7962.72",
    // Add all your actual PDF fields here...
  },
  
  webFields: {
    // Example structure - replace with your actual Web extracted fields  
    "Building Name": "Test Building",
    "Customer Name": "Test Customer",
    "Year 1 : Monthly Amount of rent": "5308.48",
    "Year 1 : Monthly Amount of service": "7962.72",
    // Add all your actual Web fields here...
  }
};

async function testCompareOnly() {
  console.log('🚀 Starting compare-only test...');
  console.log(`Contract: ${TEST_CONFIG.contractNumber} (${TEST_CONFIG.contractType})`);
  
  try {
    // Prepare the formatted sources (same format as the main flow)
    const formattedSources = {
      pdf: TEST_CONFIG.pdfFields,
      web: TEST_CONFIG.webFields
    };
    
    // Call the comparison endpoint directly
    console.log('📊 Calling comparison endpoint...');
    const compareResponse = await axios.post(`${TEST_CONFIG.serverUrl}/api/lotus-compare`, {
      formattedSources: formattedSources,
      promptKey: `LOI_${TEST_CONFIG.contractType}_fields`,
      contractNumber: TEST_CONFIG.contractNumber,
      contractType: TEST_CONFIG.contractType
    });
    
    console.log('✅ Comparison completed successfully!');
    console.log(`📋 Total comparison results: ${compareResponse.data.length}`);
    
    // Display results summary
    const matches = compareResponse.data.filter(r => r.match === true).length;
    const mismatches = compareResponse.data.filter(r => r.match === false).length;
    
    console.log(`✅ Matches: ${matches}`);
    console.log(`❌ Mismatches: ${mismatches}`);
    
    // Show first few results for preview
    console.log('\n📋 Sample results (first 5):');
    compareResponse.data.slice(0, 5).forEach((result, index) => {
      const status = result.match ? '✅' : '❌';
      console.log(`${index + 1}. ${status} ${result.field}`);
      console.log(`   PDF: ${result.pdf}`);
      console.log(`   Web: ${result.web}`);
      console.log(`   Reason: ${result.reason}\n`);
    });
    
    // Show mismatches if any
    const mismatched = compareResponse.data.filter(r => r.match === false);
    if (mismatched.length > 0) {
      console.log(`\n❌ MISMATCHED FIELDS (${mismatched.length}):`);
      mismatched.forEach((result, index) => {
        console.log(`${index + 1}. ${result.field}`);
        console.log(`   PDF: ${result.pdf}`);
        console.log(`   Web: ${result.web}`);
        console.log(`   Reason: ${result.reason}\n`);
      });
    }
    
    // Optionally save results to file for detailed analysis
    const fs = require('fs');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `compare-test-results-${timestamp}.json`;
    fs.writeFileSync(filename, JSON.stringify(compareResponse.data, null, 2));
    console.log(`📄 Detailed results saved to: ${filename}`);
    
  } catch (error) {
    console.error('❌ Comparison test failed:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

// Instructions for use
console.log(`
🔧 SETUP INSTRUCTIONS:
1. Update TEST_CONFIG with your actual contract data
2. Replace pdfFields and webFields with your extracted field data
3. Make sure your server is running on port 5001
4. Run: node test-compare-only.js

📋 To get your extracted field data:
- Run your extraction process and copy the extracted JSON fields
- Paste them into pdfFields and webFields in TEST_CONFIG above
- This will test ONLY the comparison logic without re-running extraction

🎯 This bypasses:
- PDF processing and OCR
- Field extraction and chunking
- All validation steps
- Only runs the comparison function with your existing data
`);

// Run the test
if (require.main === module) {
  testCompareOnly();
}

module.exports = { testCompareOnly };