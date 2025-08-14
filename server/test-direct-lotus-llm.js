const fs = require('fs');
const path = require('path');
const axios = require('axios');

// Direct test with actual Lotus LLM API using raw text files

async function testDirectLotusLLM() {
    console.log('🧪 Direct Lotus LLM Test with Raw Text Files');
    console.log('='.repeat(70));
    
    const LOTUS_LLM_URL = 'https://api-cpxis.lotuss.com/llm/v1/chat/completions';
    const LOTUS_API_KEY = 'accounting.lotuss.F51DAF28FD6422DDF3CD864F833CC';
    
    // Load raw text files
    const pdfRawPath = '/Users/harveygunjarueg/my-vision-app Cluade Fix/server/permanent_fixed_LO_pdf_raw_text.txt';
    const webRawPath = '/Users/harveygunjarueg/my-vision-app Cluade Fix/server/permanent_fixed_LO_web_raw_text.txt';
    
    let pdfRawText = '';
    let webRawText = '';
    
    try {
        pdfRawText = fs.readFileSync(pdfRawPath, 'utf8');
        console.log(`✅ Loaded PDF raw text: ${pdfRawText.length} characters`);
    } catch (error) {
        console.error(`❌ Failed to load PDF raw text: ${error.message}`);
        return;
    }
    
    try {
        webRawText = fs.readFileSync(webRawPath, 'utf8');
        console.log(`✅ Loaded Web raw text: ${webRawText.length} characters`);
    } catch (error) {
        console.error(`❌ Failed to load Web raw text: ${error.message}`);
        return;
    }
    
    // Test 1: PDF Field Extraction
    console.log('\n🔍 TEST 1: PDF Field Extraction');
    console.log('='.repeat(50));
    
    try {
        const pdfPromptPath = path.join(__dirname, 'prompts', 'permanent_fixed', 'fields', 'lease_terms.txt');
        const pdfPromptTemplate = fs.readFileSync(pdfPromptPath, 'utf8');
        const pdfPrompt = `${pdfPromptTemplate}\n\nPDF Content:\n${pdfRawText}`;
        
        console.log('📤 Sending PDF extraction request to Lotus LLM...');
        
        const pdfResponse = await axios.post(LOTUS_LLM_URL, {
            model: 'default',
            messages: [{
                role: 'user',
                content: pdfPrompt
            }],
            temperature: 0.1,
            max_tokens: 3000
        }, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${LOTUS_API_KEY}`
            },
            timeout: 60000 // 1 minute timeout
        });
        
        const pdfResult = pdfResponse.data.choices[0].message.content;
        console.log('✅ PDF Extraction Result:');
        console.log(pdfResult.substring(0, 1000) + (pdfResult.length > 1000 ? '...' : ''));
        
        // Try to parse as JSON
        try {
            const pdfJson = JSON.parse(pdfResult);
            console.log('\n📊 Key PDF Fields Extracted:');
            console.log(`- Lease Type: "${pdfJson['Lease Type']}"`);
            console.log(`- Monthly Rent: "${pdfJson['Year 1 : Monthly Amount of rent']}"`);
            console.log(`- Monthly Service: "${pdfJson['Year 1 : Monthly Amount of service']}"`);
            console.log(`- Total Rent Deposits: "${pdfJson['Total Rent Deposits']}"`);
            console.log(`- Total Service Deposits: "${pdfJson['Total Service Deposits']}"`);
            console.log(`- Property Tax Rate: "${pdfJson['Lease property tax rate']}"`);
        } catch (parseErr) {
            console.log('⚠️ Could not parse PDF result as JSON, showing raw response above');
        }
        
    } catch (pdfError) {
        console.error('❌ PDF extraction failed:', pdfError.response?.data || pdfError.message);
    }
    
    // Test 2: Web Field Extraction  
    console.log('\n🌐 TEST 2: Web Field Extraction');
    console.log('='.repeat(50));
    
    try {
        const webPromptPath = path.join(__dirname, 'prompts', 'permanent_fixed', 'fields', 'utilities.txt');
        const webPromptTemplate = fs.readFileSync(webPromptPath, 'utf8');
        const webPrompt = `${webPromptTemplate}\n\nWeb Content:\n${webRawText}`;
        
        console.log('📤 Sending Web extraction request to Lotus LLM...');
        
        const webResponse = await axios.post(LOTUS_LLM_URL, {
            model: 'default',
            messages: [{
                role: 'user',
                content: webPrompt
            }],
            temperature: 0.1,
            max_tokens: 2000
        }, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${LOTUS_API_KEY}`
            },
            timeout: 60000
        });
        
        const webResult = webResponse.data.choices[0].message.content;
        console.log('✅ Web Extraction Result:');
        console.log(webResult.substring(0, 800) + (webResult.length > 800 ? '...' : ''));
        
        // Try to parse as JSON
        try {
            const webJson = JSON.parse(webResult);
            console.log('\n📊 Key Web Utility Fields:');
            console.log(`- Utilities charge (Electricity): "${webJson['Utilities charge (Electricity)']}"`);
            console.log(`- Utilities charge (water): "${webJson['Utilities charge (water)']}"`);
            console.log(`- Utilities charge (cooking gas): "${webJson['Utilities charge (cooking gas)']}"`);
        } catch (parseErr) {
            console.log('⚠️ Could not parse Web result as JSON, showing raw response above');
        }
        
    } catch (webError) {
        console.error('❌ Web extraction failed:', webError.response?.data || webError.message);
    }
    
    // Test 3: Mock Meter Validation (simulate meter data)
    console.log('\n🔧 TEST 3: Meter Validation with Mock Data');
    console.log('='.repeat(50));
    
    try {
        const meterPromptPath = path.join(__dirname, 'prompts', 'meter_check.txt');
        const meterTemplate = fs.readFileSync(meterPromptPath, 'utf8');
        
        // Add contract info and mock meter data
        const contractInfo = `

CONTRACT_TYPE: LO
WEB UTILITY CHARGES:
- Utilities charge (Electricity): 7
- Utilities charge (water): 0  
- Utilities charge (cooking gas): 0`;
        
        const mockMeterData = `
Meter Tag | Meter Serial Number | Meter Mac Address | Meter Utility Type | Status | Building | Location
E001 | 01009EH028 | AA:BB:CC:DD:EE:FF | Electricity | Active | Building A | Unit 123
W001 | 02010WH029 | BB:CC:DD:EE:FF:AA | Water | Inactive | Building A | Unit 124  
G001 | 03011GH030 | CC:DD:EE:FF:AA:BB | Gas | Active | Building B | Unit 125`;
        
        const meterPrompt = `${meterTemplate}${contractInfo}\n\nMeter page content:\n${mockMeterData}`;
        
        console.log('📤 Sending Meter validation request to Lotus LLM...');
        console.log('💡 Mock scenario: Electricity meter active, Water inactive, Gas active');
        console.log('💡 Expected: Electricity ✅, Water ✅ (not required), Gas ✅ (not required)');
        
        const meterResponse = await axios.post(LOTUS_LLM_URL, {
            model: 'default',
            messages: [{
                role: 'user',
                content: meterPrompt
            }],
            temperature: 0.1,
            max_tokens: 1500
        }, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${LOTUS_API_KEY}`
            },
            timeout: 60000
        });
        
        const meterResult = meterResponse.data.choices[0].message.content;
        console.log('✅ Meter Validation Result:');
        console.log(meterResult);
        
        // Try to parse and validate the result
        try {
            const meterJson = JSON.parse(meterResult);
            console.log('\n📊 Meter Validation Summary:');
            meterJson.forEach(meter => {
                const status = meter.valid ? '✅ VALID' : '❌ INVALID';
                console.log(`- ${meter.field}: ${meter.value} → ${status} (${meter.reason})`);
            });
        } catch (parseErr) {
            console.log('⚠️ Could not parse meter result as JSON');
        }
        
    } catch (meterError) {
        console.error('❌ Meter validation failed:', meterError.response?.data || meterError.message);
    }
    
    console.log('\n🎯 TEST COMPLETE');
    console.log('This direct test shows exactly what Lotus LLM returns for your raw text files!');
    
    return {
        testCompleted: true,
        usedActualAPI: true,
        usedRealRawText: true
    };
}

// Helper function to strip think tags (from server.js)
function stripThinkTags(content) {
    if (!content) return '';
    
    // Remove <think>...</think> blocks
    let cleaned = content.replace(/<think>[\s\S]*?<\/think>/gi, '');
    
    // Remove reasoning_content if it exists
    if (content.includes('reasoning_content')) {
        try {
            const parsed = JSON.parse(content);
            if (parsed.reasoning_content) {
                cleaned = parsed.content || parsed.message || '';
            }
        } catch (e) {
            // If parsing fails, continue with regex cleaning
        }
    }
    
    // Clean up any remaining artifacts
    cleaned = cleaned.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
    
    return cleaned;
}

if (require.main === module) {
    testDirectLotusLLM()
        .then(result => {
            console.log('\n🏆 Direct Lotus LLM Test Complete');
            console.log('✅ Used actual API calls with your real raw text files');
        })
        .catch(error => {
            console.error('💥 Direct test failed:', error.message);
            process.exit(1);
        });
}

module.exports = { testDirectLotusLLM };