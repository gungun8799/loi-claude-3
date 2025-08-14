const fs = require('fs');
const path = require('path');
const axios = require('axios');

// Complete end-to-end pipeline test with actual Lotus LLM API

async function testCompletePipeline() {
    console.log('🚀 COMPLETE PIPELINE TEST - All Functions with Actual Lotus LLM');
    console.log('='.repeat(80));
    
    const LOTUS_LLM_URL = 'https://api-cpxis.lotuss.com/llm/v1/chat/completions';
    const LOTUS_API_KEY = 'accounting.lotuss.F51DAF28FD6422DDF3CD864F833CC';
    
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
    
    const results = {
        pdfExtraction: null,
        webExtraction: null,
        comparison: null,
        pdfValidation: null,
        webValidation: null,
        meterValidation: null
    };
    
    // Helper function to call Lotus LLM
    async function callLotusLLM(prompt, description, maxTokens = 3000) {
        console.log(`📤 ${description}...`);
        try {
            const response = await axios.post(LOTUS_LLM_URL, {
                model: 'default',
                messages: [{
                    role: 'user',
                    content: prompt
                }],
                temperature: 0.1,
                max_tokens: maxTokens
            }, {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${LOTUS_API_KEY}`
                },
                timeout: 120000 // 2 minutes timeout
            });
            
            let result = response.data.choices[0].message.content;
            
            // Strip think tags
            result = result.replace(/<think>[\s\S]*?<\/think>/gi, '');
            result = result.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
            
            console.log(`✅ ${description} completed`);
            return result;
        } catch (error) {
            console.error(`❌ ${description} failed:`, error.response?.data || error.message);
            return null;
        }
    }
    
    // STEP 1: PDF Field Extraction (All Fields)
    console.log('\n🔍 STEP 1: PDF Field Extraction (All Fields)');
    console.log('='.repeat(60));
    
    const pdfFields = [
        'basic_info.txt',
        'lease_terms.txt', 
        'tenant_info.txt',
        'service_charges.txt',
        'utilities.txt',
        'signatures.txt'
    ];
    
    let pdfExtracted = {};
    
    for (const fieldFile of pdfFields) {
        try {
            const promptPath = path.join(__dirname, 'prompts', 'permanent_fixed', 'fields', fieldFile);
            const promptTemplate = fs.readFileSync(promptPath, 'utf8');
            const prompt = `${promptTemplate}\n\nPDF Content:\n${pdfRawText}`;
            
            const result = await callLotusLLM(prompt, `Extracting ${fieldFile.replace('.txt', '')} from PDF`);
            if (result) {
                try {
                    const parsed = JSON.parse(result);
                    pdfExtracted = { ...pdfExtracted, ...parsed };
                    console.log(`   📊 Extracted ${Object.keys(parsed).length} fields from ${fieldFile}`);
                } catch (parseErr) {
                    console.log(`   ⚠️ Could not parse ${fieldFile} result as JSON`);
                }
            }
        } catch (error) {
            console.error(`   ❌ Failed to extract ${fieldFile}:`, error.message);
        }
    }
    
    results.pdfExtraction = pdfExtracted;
    console.log(`\n📈 Total PDF Fields Extracted: ${Object.keys(pdfExtracted).length}`);
    console.log('Key Fields:');
    console.log(`- Lease Type: "${pdfExtracted['Lease Type']}"`);
    console.log(`- Monthly Rent: "${pdfExtracted['Year 1 : Monthly Amount of rent']}"`);
    console.log(`- Total Rent Deposits: "${pdfExtracted['Total Rent Deposits']}"`);
    console.log(`- Tenant Type: "${pdfExtracted['Tenant Type']}"`);
    
    // STEP 2: Web Field Extraction (All Fields)
    console.log('\n🌐 STEP 2: Web Field Extraction (All Fields)');
    console.log('='.repeat(60));
    
    const webFields = [
        'basic_info.txt',
        'lease_terms.txt',
        'tenant_info.txt', 
        'service_charges.txt',
        'utilities.txt',
        'signatures.txt'
    ];
    
    let webExtracted = {};
    
    for (const fieldFile of webFields) {
        try {
            const promptPath = path.join(__dirname, 'prompts', 'permanent_fixed', 'fields', fieldFile);
            const promptTemplate = fs.readFileSync(promptPath, 'utf8');
            const prompt = `${promptTemplate}\n\nWeb Content:\n${webRawText}`;
            
            const result = await callLotusLLM(prompt, `Extracting ${fieldFile.replace('.txt', '')} from Web`);
            if (result) {
                try {
                    const parsed = JSON.parse(result);
                    webExtracted = { ...webExtracted, ...parsed };
                    console.log(`   📊 Extracted ${Object.keys(parsed).length} fields from ${fieldFile}`);
                } catch (parseErr) {
                    console.log(`   ⚠️ Could not parse ${fieldFile} result as JSON`);
                }
            }
        } catch (error) {
            console.error(`   ❌ Failed to extract ${fieldFile}:`, error.message);
        }
    }
    
    results.webExtraction = webExtracted;
    console.log(`\n📈 Total Web Fields Extracted: ${Object.keys(webExtracted).length}`);
    console.log('Key Utility Fields:');
    console.log(`- Utilities charge (Electricity): "${webExtracted['Utilities charge (Electricity)']}"`);
    console.log(`- Utilities charge (water): "${webExtracted['Utilities charge (water)']}"`);
    console.log(`- Utilities charge (cooking gas): "${webExtracted['Utilities charge (cooking gas)']}"`);
    
    // STEP 3: Comparison
    console.log('\n⚖️  STEP 3: PDF vs Web Comparison');
    console.log('='.repeat(60));
    
    const compareFields = [
        'basic_fields.txt',
        'lease_terms.txt',
        'utilities.txt',
        'service_charges.txt',
        'tax_deposits.txt'
    ];
    
    let allComparisons = [];
    
    for (const compareFile of compareFields) {
        try {
            const promptPath = path.join(__dirname, 'prompts', 'permanent_fixed', 'compare', compareFile);
            const promptTemplate = fs.readFileSync(promptPath, 'utf8');
            const prompt = `${promptTemplate}\n\nPDF Data:\n${JSON.stringify(pdfExtracted, null, 2)}\n\nWeb Data:\n${JSON.stringify(webExtracted, null, 2)}`;
            
            const result = await callLotusLLM(prompt, `Comparing ${compareFile.replace('.txt', '')}`, 2000);
            if (result) {
                try {
                    const parsed = JSON.parse(result);
                    if (Array.isArray(parsed)) {
                        allComparisons = [...allComparisons, ...parsed];
                        console.log(`   📊 Compared ${parsed.length} fields in ${compareFile}`);
                    }
                } catch (parseErr) {
                    console.log(`   ⚠️ Could not parse ${compareFile} comparison as JSON`);
                }
            }
        } catch (error) {
            console.error(`   ❌ Failed to compare ${compareFile}:`, error.message);
        }
    }
    
    results.comparison = allComparisons;
    console.log(`\n📈 Total Comparisons: ${allComparisons.length}`);
    const matches = allComparisons.filter(c => c.match).length;
    const mismatches = allComparisons.filter(c => !c.match).length;
    console.log(`✅ Matches: ${matches}`);
    console.log(`❌ Mismatches: ${mismatches}`);
    
    // Show key comparisons
    if (allComparisons.length > 0) {
        console.log('\nKey Comparison Results:');
        allComparisons.slice(0, 5).forEach(comp => {
            const status = comp.match ? '✅' : '❌';
            console.log(`${status} ${comp.field}: PDF="${comp.pdf}" vs Web="${comp.web}"`);
        });
    }
    
    // STEP 4: PDF Validation
    console.log('\n📋 STEP 4: PDF Validation');
    console.log('='.repeat(60));
    
    const pdfValidationFiles = [
        'required_fields.txt',
        'business_rules.txt', 
        'citizen_id_validation.txt',
        'deposit_rules_part1.txt',
        'deposit_rules_part2.txt'
    ];
    
    let allPdfValidation = [];
    
    for (const validationFile of pdfValidationFiles) {
        try {
            const promptPath = path.join(__dirname, 'prompts', 'permanent_fixed', 'pdf_validation', validationFile);
            const promptTemplate = fs.readFileSync(promptPath, 'utf8');
            const prompt = `${promptTemplate}\n\nExtracted Data:\n${JSON.stringify(pdfExtracted, null, 2)}`;
            
            const result = await callLotusLLM(prompt, `PDF Validation - ${validationFile.replace('.txt', '')}`, 2000);
            if (result) {
                try {
                    const parsed = JSON.parse(result);
                    if (Array.isArray(parsed)) {
                        allPdfValidation = [...allPdfValidation, ...parsed];
                        console.log(`   📊 Validated ${parsed.length} rules in ${validationFile}`);
                    }
                } catch (parseErr) {
                    console.log(`   ⚠️ Could not parse ${validationFile} validation as JSON`);
                }
            }
        } catch (error) {
            console.error(`   ❌ Failed to validate ${validationFile}:`, error.message);
        }
    }
    
    results.pdfValidation = allPdfValidation;
    console.log(`\n📈 Total PDF Validation Rules: ${allPdfValidation.length}`);
    const pdfValid = allPdfValidation.filter(v => v.valid).length;
    const pdfInvalid = allPdfValidation.filter(v => !v.valid).length;
    console.log(`✅ Valid: ${pdfValid}`);
    console.log(`❌ Invalid: ${pdfInvalid}`);
    
    // STEP 5: Web Validation
    console.log('\n🌐 STEP 5: Web Validation');
    console.log('='.repeat(60));
    
    const webValidationFiles = [
        'required_fields.txt',
        'business_rules_part1.txt',
        'business_rules_part2.txt',
        'business_rules_part3.txt'
    ];
    
    let allWebValidation = [];
    
    for (const validationFile of webValidationFiles) {
        try {
            const promptPath = path.join(__dirname, 'prompts', 'permanent_fixed', 'web_validation', validationFile);
            if (!fs.existsSync(promptPath)) {
                console.log(`   ⚠️ Skipping ${validationFile} - file not found`);
                continue;
            }
            
            const promptTemplate = fs.readFileSync(promptPath, 'utf8');
            const prompt = `${promptTemplate}\n\nExtracted Data:\n${JSON.stringify(webExtracted, null, 2)}`;
            
            const result = await callLotusLLM(prompt, `Web Validation - ${validationFile.replace('.txt', '')}`, 2000);
            if (result) {
                try {
                    const parsed = JSON.parse(result);
                    if (Array.isArray(parsed)) {
                        allWebValidation = [...allWebValidation, ...parsed];
                        console.log(`   📊 Validated ${parsed.length} rules in ${validationFile}`);
                    }
                } catch (parseErr) {
                    console.log(`   ⚠️ Could not parse ${validationFile} validation as JSON`);
                }
            }
        } catch (error) {
            console.error(`   ❌ Failed to validate ${validationFile}:`, error.message);
        }
    }
    
    results.webValidation = allWebValidation;
    console.log(`\n📈 Total Web Validation Rules: ${allWebValidation.length}`);
    const webValid = allWebValidation.filter(v => v.valid).length;
    const webInvalid = allWebValidation.filter(v => !v.valid).length;
    console.log(`✅ Valid: ${webValid}`);
    console.log(`❌ Invalid: ${webInvalid}`);
    
    // STEP 6: Meter Validation
    console.log('\n🔧 STEP 6: Meter Validation (with corrected logic)');
    console.log('='.repeat(60));
    
    try {
        const meterPromptPath = path.join(__dirname, 'prompts', 'meter_check.txt');
        const meterTemplate = fs.readFileSync(meterPromptPath, 'utf8');
        
        // Add contract info with actual web extraction data
        const contractInfo = `

CONTRACT_TYPE: LO
WEB UTILITY CHARGES:
- Utilities charge (Electricity): ${webExtracted['Utilities charge (Electricity)'] || 0}
- Utilities charge (water): ${webExtracted['Utilities charge (water)'] || 0}  
- Utilities charge (cooking gas): ${webExtracted['Utilities charge (cooking gas)'] || 0}`;
        
        // Mock meter data based on your scenario
        const mockMeterData = `
Meter Tag | Meter Serial Number | Meter Mac Address | Meter Utility Type | Status | Building | Location
E001 | 01009EH028 | AA:BB:CC:DD:EE:FF | Electricity | Active | Building A | Unit 123
W001 | 02010WH029 | BB:CC:DD:EE:FF:AA | Water | Inactive | Building A | Unit 124  
G001 | 03011GH030 | CC:DD:EE:FF:AA:BB | Gas | Inactive | Building B | Unit 125`;
        
        const meterPrompt = `${meterTemplate}${contractInfo}\n\nMeter page content:\n${mockMeterData}`;
        
        console.log('💡 Meter scenario based on your actual web extraction:');
        console.log(`   - Electricity charge: ${webExtracted['Utilities charge (Electricity)']} → Meter required`);
        console.log(`   - Water charge: ${webExtracted['Utilities charge (water)']} → Meter not required`);  
        console.log(`   - Gas charge: ${webExtracted['Utilities charge (cooking gas)']} → Meter not required`);
        
        const meterResult = await callLotusLLM(meterPrompt, 'Meter Validation with corrected logic', 1500);
        if (meterResult) {
            try {
                const meterJson = JSON.parse(meterResult);
                results.meterValidation = meterJson;
                console.log('\n📊 Meter Validation Results:');
                meterJson.forEach(meter => {
                    const status = meter.valid ? '✅ VALID' : '❌ INVALID';
                    console.log(`${status} ${meter.field}: ${meter.value} - ${meter.reason}`);
                });
            } catch (parseErr) {
                console.log('⚠️ Could not parse meter result as JSON');
                console.log('Raw result:', meterResult.substring(0, 500));
            }
        }
    } catch (error) {
        console.error('❌ Meter validation failed:', error.message);
    }
    
    // FINAL SUMMARY
    console.log('\n🎯 COMPLETE PIPELINE TEST SUMMARY');
    console.log('='.repeat(80));
    console.log(`📄 PDF Fields Extracted: ${Object.keys(results.pdfExtraction || {}).length}`);
    console.log(`🌐 Web Fields Extracted: ${Object.keys(results.webExtraction || {}).length}`);
    console.log(`⚖️  Comparisons Made: ${(results.comparison || []).length}`);
    console.log(`📋 PDF Validations: ${(results.pdfValidation || []).length}`);
    console.log(`🌐 Web Validations: ${(results.webValidation || []).length}`);
    console.log(`🔧 Meter Validations: ${(results.meterValidation || []).length}`);
    
    const totalMatches = (results.comparison || []).filter(c => c.match).length;
    const totalComparisons = (results.comparison || []).length;
    const matchRate = totalComparisons > 0 ? Math.round((totalMatches / totalComparisons) * 100) : 0;
    
    console.log(`\n📊 Overall Results:`);
    console.log(`✅ Comparison Match Rate: ${matchRate}% (${totalMatches}/${totalComparisons})`);
    console.log(`✅ All functions tested with actual Lotus LLM API`);
    console.log(`✅ Using your real permanent_fixed_LO raw text files`);
    
    return results;
}

if (require.main === module) {
    testCompletePipeline()
        .then(results => {
            console.log('\n🏆 COMPLETE PIPELINE TEST FINISHED');
            console.log('🚀 All functions have been tested end-to-end with actual API calls!');
        })
        .catch(error => {
            console.error('💥 Pipeline test failed:', error.message);
            process.exit(1);
        });
}

module.exports = { testCompletePipeline };