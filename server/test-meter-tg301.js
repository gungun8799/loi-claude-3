import axios from 'axios';

const BASE_URL = 'http://localhost:5001';

async function testMeterScrape() {
  console.log('=== Starting Meter Scrape Test for TG301 5158 ===\n');
  
  try {
    // Step 1: Login to Simplicity
    console.log('Step 1: Logging in to Simplicity...');
    const loginResponse = await axios.post(`${BASE_URL}/api/scrape-login`, {
      systemType: 'simplicity',
      username: 'john.pattanakarn@lotuss.com', // You'll need to provide actual credentials
      password: 'Gofresh@0725-19' // You'll need to provide actual credentials
    });
    
    if (loginResponse.data.success) {
      console.log('✅ Login successful');
      console.log('Login response:', loginResponse.data.message);
    } else {
      console.error('❌ Login failed:', loginResponse.data.message);
      return;
    }
    
    // Wait a bit for the session to stabilize
    console.log('\nWaiting for session to stabilize...');
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Step 2: Test meter check with TG301 5158
    console.log('\nStep 2: Testing meter check with search term "TG301 5158"...');
    
    const meterCheckResponse = await axios.post(`${BASE_URL}/api/meter-check`, {
      contractNumber: 'TG301_5158', // Using underscore format as backup
      unitId: 'TG301',
      buildingId: '5158'
    });
    
    console.log('\n✅ Meter check successful!');
    console.log('Response:', JSON.stringify(meterCheckResponse.data, null, 2));
    
    // Display the meter validation results
    if (meterCheckResponse.data.meterValidation) {
      console.log('\n=== Meter Validation Results ===');
      console.log('Has Meter:', meterCheckResponse.data.meterValidation.hasMeter);
      console.log('Meter Present:', meterCheckResponse.data.meterValidation.meterPresent);
      console.log('Raw Data:', meterCheckResponse.data.meterValidation.rawData);
    }
    
  } catch (error) {
    console.error('\n❌ Error during meter scrape test:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Message:', error.response.data.message || error.response.data);
      console.error('Details:', error.response.data.error);
    } else {
      console.error('Error:', error.message);
    }
  }
}

// Run the test
console.log('Starting test in 2 seconds...\n');
setTimeout(testMeterScrape, 2000);