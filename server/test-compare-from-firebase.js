/**
 * Test script to run comparison using data already stored in Firebase
 * Fetches extracted fields from Firebase and runs comparison only
 */

const axios = require('axios');
const admin = require('firebase-admin');

// Initialize Firebase (reuse existing config)
if (!admin.apps.length) {
  try {
    const serviceAccount = require('./loi-checker-firebase-adminsdk-fbsvc-5b4567b1a4.json');
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
  } catch (error) {
    console.error('❌ Firebase initialization failed:', error.message);
    console.log('Make sure firebase-service-account.json exists in server directory');
    process.exit(1);
  }
}

const db = admin.firestore();

// Configuration
const TEST_CONFIG = {
  serverUrl: 'http://localhost:5001',
  contractNumber: '5095_LO2505_00120', // Replace with your contract number
  contractType: 'permanent_fixed' // or 'service_express'
};

async function loadExtractedFieldsFromFirebase(contractNumber) {
  console.log(`🔍 Loading extracted fields for ${contractNumber} from Firebase...`);
  
  try {
    // Try to load from compare_result collection first (most recent)
    const docId = contractNumber.replace(/\//g, '_');
    const compareDoc = await db.collection('compare_result').doc(docId).get();
    
    if (compareDoc.exists) {
      const data = compareDoc.data();
      
      // Extract PDF and Web fields from the stored data
      if (data.pdf_fields && data.web_fields) {
        console.log('✅ Found extracted fields in compare_result collection');
        return {
          pdf: JSON.parse(data.pdf_fields),
          web: JSON.parse(data.web_fields)
        };
      }
      
      // Alternative: if fields are stored differently
      if (data.extracted_fields) {
        console.log('✅ Found extracted fields in alternative format');
        return {
          pdf: data.extracted_fields.pdf || {},
          web: data.extracted_fields.web || {}
        };
      }
    }
    
    // Try the contracts collection as fallback
    console.log('🔍 Trying contracts collection...');
    const contractDoc = await db.collection('contracts').doc(docId).get();
    
    if (contractDoc.exists) {
      const data = contractDoc.data();
      if (data.pdf_fields && data.web_fields) {
        console.log('✅ Found extracted fields in contracts collection');
        return {
          pdf: typeof data.pdf_fields === 'string' ? JSON.parse(data.pdf_fields) : data.pdf_fields,
          web: typeof data.web_fields === 'string' ? JSON.parse(data.web_fields) : data.web_fields
        };
      }
    }
    
    throw new Error(`No extracted fields found for contract ${contractNumber}`);
    
  } catch (error) {
    console.error('❌ Failed to load extracted fields:', error.message);
    throw error;
  }
}

async function testCompareFromFirebase() {
  console.log('🚀 Starting compare test using Firebase data...');
  console.log(`Contract: ${TEST_CONFIG.contractNumber} (${TEST_CONFIG.contractType})`);
  
  try {
    // Load extracted fields from Firebase
    const formattedSources = await loadExtractedFieldsFromFirebase(TEST_CONFIG.contractNumber);
    
    console.log(`📊 Loaded PDF fields: ${Object.keys(formattedSources.pdf).length}`);
    console.log(`📊 Loaded Web fields: ${Object.keys(formattedSources.web).length}`);
    
    // Preview some fields
    console.log('\n📋 Sample PDF fields:');
    Object.entries(formattedSources.pdf).slice(0, 3).forEach(([key, value]) => {
      console.log(`  ${key}: ${value}`);
    });
    
    console.log('\n📋 Sample Web fields:');
    Object.entries(formattedSources.web).slice(0, 3).forEach(([key, value]) => {
      console.log(`  ${key}: ${value}`);
    });
    
    // Call the comparison endpoint
    console.log('\n🔄 Running comparison...');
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
    
    // Show mismatches
    const mismatched = compareResponse.data.filter(r => r.match === false);
    if (mismatched.length > 0) {
      console.log(`\n❌ MISMATCHED FIELDS (${mismatched.length}):`);
      mismatched.forEach((result, index) => {
        console.log(`${index + 1}. ${result.field}`);
        console.log(`   PDF: "${result.pdf}"`);
        console.log(`   Web: "${result.web}"`);
        console.log(`   Reason: ${result.reason}\n`);
      });
    }
    
    // Save results
    const fs = require('fs');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `compare-firebase-test-${timestamp}.json`;
    fs.writeFileSync(filename, JSON.stringify({
      contract: TEST_CONFIG.contractNumber,
      contractType: TEST_CONFIG.contractType,
      summary: { total: compareResponse.data.length, matches, mismatches },
      results: compareResponse.data
    }, null, 2));
    console.log(`📄 Results saved to: ${filename}`);
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

// Usage instructions
if (require.main === module) {
  console.log(`
🔧 USAGE:
1. Update contractNumber in TEST_CONFIG to your target contract
2. Make sure your server is running on port 5001  
3. Run: node test-compare-from-firebase.js

📋 This script will:
- Load already extracted PDF and Web fields from Firebase
- Run ONLY the comparison function
- Show detailed mismatch results
- Save results to a JSON file

🎯 Benefits:
- No need to re-run extraction
- Tests comparison logic only
- Uses your actual stored data
- Fast iteration for prompt testing
`);

  testCompareFromFirebase();
}

module.exports = { testCompareFromFirebase };