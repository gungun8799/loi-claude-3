const fs = require('fs');
const path = require('path');
const axios = require('axios');

// ============= CONFIGURATION =============
const LOTUS_LLM_URL = 'https://api-cpxis.lotuss.com/llm/v1/chat/completions';
const LOTUS_API_KEY = 'accounting.lotuss.F51DAF28FD6422DDF3CD864F833CC';

// ============= PASTE YOUR TEST DATA HERE =============
const RAW_TEXT = `
"Rental Schedule  
Rental Ratio (%):                40.00
   
Lease Property Tax:                Submit        PTS - PT Standard
 
Refresh
Period From        Period To        Unit(s)        Gross Rent (p.m.)        Gross Rent (psmpm)        Net Rent (p.m.)        Net Rent (psmpm)        Fixed Rent (psmpm)        Service Charge - Fixed (psmpm)        Land and Building Tax (psmpm)
17-Jul-2025        16-Jul-2026        PG01        1,560.00        780.00        600.00        300.00        300.00        450.00        30.00

Monthly Charges: Yes
Monthly Amount of Charges (Please input Lease Year = 0, if you want to set charges for whole lease period.)   
 Add DeleteConversion Tool
                 Lease Year        Start Date        End Date        Amount        Monthly Amount        Minimum ROS - Monthly Rate (psm)
        Submit         
          
17-Jul-2025
          
16-Jul-2026
         
PSMPM:                750.0000
1,500.0000
         2,000.00
1
1 item(s) total
Refresh Monthly Charge
                 Space        Applicable Start Date        Applicable End Date        Charge Type        Charge Description        Is Rent?        Amount        Monthly Amount        Tax Code        Tax Amount        Total Amount Including Tax        Waived        Remarks
        Submit                17-Jul-2025        16-Jul-2026         Fixed Rent        Fixed Rent        Yes        
PSMPM:                300.0000
  
Tax Included:                
          
600.0000
         NOV        0.00        600.00        No        
        Submit                17-Jul-2025        16-Jul-2026         Service Charge - Fixed        Service Charge - Fixed        No        
PSMPM:                450.0000
  
Tax Included:                
          
900.0000
         S-7        63.00        963.00        No        
        Submit                17-Jul-2025        16-Jul-2026         Land and Building Tax        Land and Building Tax        No        
PSMPM:                30.0000
  
Tax Included:                
          
60.0000
         NOV        0.00        60.00        No        "
`;

const DATA_SOURCE = 'web'; // Change to 'web' or 'pdf'
const CONTRACT_TYPE = 'service_express'; // Change to 'service_express' or 'permanent_fixed'

// ============= EXTRACTED FUNCTIONS FROM SERVER.JS =============

// Contract type determination (simplified for testing)
async function determineContractType(text) {
  if (CONTRACT_TYPE) {
    console.log(`[📋 Using predefined contract type: ${CONTRACT_TYPE}]`);
    return CONTRACT_TYPE;
  }
  
  // Auto-detection logic (from server.js)
  try {
    const prompt = `Analyze this Thai contract text and determine if it's a "service_express" or "permanent_fixed" contract type. Look for indicators like contract structure, field complexity, and terminology. Return only "service_express" or "permanent_fixed".

Text: ${text.substring(0, 2000)}...`;
    
    const response = await axios.post(LOTUS_LLM_URL, {
      model: 'default',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.1
    }, {
      headers: {
        'Authorization': `Bearer ${LOTUS_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });
    
    const result = response.data.choices[0].message.content.trim().toLowerCase();
    return result.includes('service_express') ? 'service_express' : 'permanent_fixed';
  } catch (error) {
    console.warn('[⚠️ Contract type determination failed, using permanent_fixed]', error.message);
    return 'permanent_fixed';
  }
}

// Helper function to load prompts based on data source (from server.js)
const loadPrompt = (contractType, fieldName, dataSource) => {
  const fieldsDir = dataSource === 'web' ? 'fields_web' : 'fields_pdf';
  const promptPath = path.join(__dirname, 'prompts', contractType, fieldsDir, `${fieldName}.txt`);
  
  // For Service Express, use the new structure; for Permanent Fixed, fall back to old structure if new doesn't exist
  if (contractType === 'service_express' || fs.existsSync(promptPath)) {
    return fs.readFileSync(promptPath, 'utf8');
  } else {
    // Fallback for Permanent Fixed until it's restructured
    const fallbackPath = path.join(__dirname, 'prompts', contractType, 'fields', `${fieldName}.txt`);
    return fs.readFileSync(fallbackPath, 'utf8');
  }
};

// Field-specific intelligent chunking (extracted from server.js)
async function processWithFieldSpecificChunking(text, contractType, dataSource = 'pdf') {
  console.log(`[🧠 Smart field-specific processing] Contract type: ${contractType}, Data source: ${dataSource}`);
  
  // Define field-specific prompts for each contract type
  const fieldPrompts = {
    permanent_fixed: [
      { 
        name: 'basic_info',
        prompt: loadPrompt('permanent_fixed', 'basic_info', dataSource),
        keywords: ['contract number', 'building name', 'building id', 'brand name', 'customer name', 'unit id', 'space', 'commencement'],
        priority: 1
      },
      { 
        name: 'tenant_info',
        prompt: loadPrompt('permanent_fixed', 'tenant_info', dataSource),
        keywords: ['tenant type', 'billing', 'payment', 'monthly rental', 'service rate', 'deposit'],
        priority: 2
      },
      { 
        name: 'lease_terms',
        prompt: loadPrompt('permanent_fixed', 'lease_terms', dataSource),
        keywords: ['year 1', 'year 2', 'lease type', 'tax rate', 'contract start', 'contract end', 'charge type', 'amount'],
        priority: 3
      },
      {
        name: 'service_charges',
        prompt: loadPrompt('permanent_fixed', 'service_charges', dataSource),
        keywords: ['service charge', 'ค่าบริการพิเศษ', 'common area', 'พื้นที่ส่วนกลาง', 'cool air', 'ไอเย็น'],
        priority: 4
      },
      {
        name: 'utilities',
        prompt: loadPrompt('permanent_fixed', 'utilities', dataSource),
        keywords: ['utility', 'ค่าน้ำ', 'ค่าไฟฟ้า', 'water', 'electricity'],
        priority: 5
      },
      {
        name: 'signatures',
        prompt: loadPrompt('permanent_fixed', 'signatures', dataSource),
        keywords: ['ลงลายมือชื่อ', 'ผู้ให้เช่า', 'ผู้เช่า', 'พยาน', 'signature', 'witness'],
        priority: 6
      },
      {
        name: 'citizen_id',
        prompt: loadPrompt('permanent_fixed', 'citizen_id', dataSource),
        keywords: ['citizen id', 'เลขประจำตัวประชาชน', 'identification', 'บัตรประชาชน'],
        priority: 7
      }
    ],
    service_express: [
      { 
        name: 'basic_info',
        prompt: loadPrompt('service_express', 'basic_info', dataSource),
        keywords: ['contract number', 'building name', 'building id', 'brand name', 'customer name', 'unit id', 'space', 'commencement'],
        priority: 1
      },
      { 
        name: 'tenant_info',
        prompt: loadPrompt('service_express', 'tenant_info', dataSource),
        keywords: ['tenant type', 'billing', 'payment', 'monthly rental', 'service rate', 'deposit'],
        priority: 2
      },
      { 
        name: 'lease_terms',
        prompt: loadPrompt('service_express', 'lease_terms', dataSource),
        keywords: ['year 1', 'year 2', 'lease type', 'tax rate', 'contract start', 'contract end', 'charge type', 'amount'],
        priority: 3
      },
      {
        name: 'service_charges',
        prompt: loadPrompt('service_express', 'service_charges', dataSource),
        keywords: ['service charge', 'ค่าบริการพิเศษ', 'common area', 'พื้นที่ส่วนกลาง', 'cool air', 'ไอเย็น'],
        priority: 4
      },
      {
        name: 'utilities',
        prompt: loadPrompt('service_express', 'utilities', dataSource),
        keywords: ['utility', 'ค่าน้ำ', 'ค่าไฟฟ้า', 'water', 'electricity'],
        priority: 5
      },
      {
        name: 'signatures',
        prompt: loadPrompt('service_express', 'signatures', dataSource),
        keywords: ['ลงลายมือชื่อ', 'ผู้ให้เช่า', 'ผู้เช่า', 'พยาน', 'signature', 'witness'],
        priority: 6
      },
      {
        name: 'citizen_id',
        prompt: loadPrompt('service_express', 'citizen_id', dataSource),
        keywords: ['citizen id', 'เลขประจำตัวประชาชน', 'identification', 'บัตรประชาชน'],
        priority: 7
      }
    ]
  };

  const prompts = fieldPrompts[contractType] || fieldPrompts.permanent_fixed;
  const fieldResults = {};
  
  // Process each field type separately
  for (const fieldSpec of prompts) {
    console.log(`[🔄 Processing field: ${fieldSpec.name}]`);
    
    try {
      const response = await axios.post(LOTUS_LLM_URL, {
        model: 'default',
        messages: [
          { role: 'system', content: 'You are a helpful assistant that extracts information from documents and returns only valid JSON.' },
          { role: 'user', content: `${fieldSpec.prompt}\n\nText:\n${text}` }
        ],
        temperature: 0.1,
        chat_template_kwargs: {
          "add_generation_prompt": true,
          "continue_final_message": false
        }
      }, {
        headers: {
          'Authorization': `Bearer ${LOTUS_API_KEY}`,
          'Content-Type': 'application/json'
        }
      });

      let jsonResult;
      try {
        const content = response.data.choices[0].message.content.trim();
        // Extract JSON from markdown code blocks if present
        const jsonMatch = content.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
        const jsonStr = jsonMatch ? jsonMatch[1] : content;
        jsonResult = JSON.parse(jsonStr);
      } catch (parseError) {
        console.warn(`[⚠️ JSON parse error for ${fieldSpec.name}]`, parseError.message);
        jsonResult = { error: 'Failed to parse JSON', raw_content: response.data.choices[0].message.content };
      }

      // Merge results
      Object.assign(fieldResults, jsonResult);
      
      console.log(`[✅ ${fieldSpec.name} completed: ${Object.keys(jsonResult).length} fields]`);
      
    } catch (error) {
      console.error(`[❌ Error processing ${fieldSpec.name}]:`, error.message);
      fieldResults[`${fieldSpec.name}_error`] = error.message;
    }
  }
  
  return fieldResults;
}

// ============= MAIN TEST FUNCTION =============
async function runFieldExtractionTest() {
  console.log('🚀 Starting Field Extraction Test');
  console.log('='.repeat(50));
  console.log(`📄 Text length: ${RAW_TEXT.trim().length} characters`);
  console.log(`📊 Data source: ${DATA_SOURCE}`);
  console.log(`📋 Contract type: ${CONTRACT_TYPE}`);
  console.log('='.repeat(50));
  
  if (RAW_TEXT.trim() === 'PASTE YOUR RAW TEXT HERE') {
    console.error('❌ Please paste your raw text in the RAW_TEXT variable at the top of this file.');
    return;
  }
  
  try {
    // Determine contract type
    const contractType = await determineContractType(RAW_TEXT);
    console.log(`[🔍 Final contract type: ${contractType}]`);
    
    const startTime = Date.now();
    
    // Process with field-specific chunking
    const results = await processWithFieldSpecificChunking(RAW_TEXT, contractType, DATA_SOURCE);
    
    const endTime = Date.now();
    const processingTime = ((endTime - startTime) / 1000).toFixed(2);
    
    console.log('\n' + '='.repeat(50));
    console.log('🎉 EXTRACTION RESULTS');
    console.log('='.repeat(50));
    console.log(`⏱️  Processing time: ${processingTime} seconds`);
    console.log(`📊 Fields extracted: ${Object.keys(results).length}`);
    console.log('\n📋 Extracted Fields:');
    console.log(JSON.stringify(results, null, 2));
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    console.error('Stack trace:', error.stack);
  }
}

// ============= INSTRUCTIONS =============
console.log(`
🔧 Field Extraction Test Script
===============================

📝 Instructions:
1. Paste your raw text in the RAW_TEXT variable above
2. Set DATA_SOURCE to 'web' or 'pdf' 
3. Set CONTRACT_TYPE to 'service_express' or 'permanent_fixed'
4. Run: node test-field-extraction.js

🚀 Starting test...
`);

// Run the test
runFieldExtractionTest();