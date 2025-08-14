const fs = require('fs');
const path = require('path');

// Test script to validate Permanent Fixed prompts with raw text files
// Tests both LO and LR contract patterns

const testFiles = {
    'LO_Contract': '/Users/harveygunjarueg/my-vision-app Cluade Fix/server/permanent_fixed_LO_pdf_raw_text.txt',
    'LR_Contract': '/Users/harveygunjarueg/my-vision-app Cluade Fix/server/permanent_fixed_LR_pdf_raw_text.txt'
};

const promptFiles = {
    'basic_info': '/Users/harveygunjarueg/my-vision-app Cluade Fix/server/prompts/permanent_fixed/fields/basic_info.txt',
    'lease_terms': '/Users/harveygunjarueg/my-vision-app Cluade Fix/server/prompts/permanent_fixed/fields/lease_terms.txt',
    'tenant_info': '/Users/harveygunjarueg/my-vision-app Cluade Fix/server/prompts/permanent_fixed/fields/tenant_info.txt',
    'signatures': '/Users/harveygunjarueg/my-vision-app Cluade Fix/server/prompts/permanent_fixed/fields/signatures.txt',
    'citizen_id_validation': '/Users/harveygunjarueg/my-vision-app Cluade Fix/server/prompts/permanent_fixed/pdf_validation/citizen_id_validation.txt'
};

function loadFile(filePath) {
    try {
        return fs.readFileSync(filePath, 'utf8');
    } catch (error) {
        console.error(`Error loading file ${filePath}:`, error.message);
        return null;
    }
}

function simulateAPICall(prompt, rawText, testName) {
    console.log(`\n${'='.repeat(80)}`);
    console.log(`🧪 TEST: ${testName}`);
    console.log(`📄 Prompt Length: ${prompt.length} characters`);
    console.log(`📝 Raw Text Length: ${rawText.length} characters`);
    console.log(`${'='.repeat(80)}`);
    
    // Simulate the prompt that would be sent to Claude
    const fullPrompt = `${prompt}\n\nRAW TEXT TO ANALYZE:\n${rawText}`;
    
    console.log(`\n📨 FULL PROMPT PREVIEW (first 500 chars):`);
    console.log(`${fullPrompt.substring(0, 500)}...`);
    
    console.log(`\n📊 PROMPT ANALYSIS:`);
    console.log(`- Full prompt length: ${fullPrompt.length} characters`);
    console.log(`- Expected token count: ~${Math.ceil(fullPrompt.length / 4)} tokens`);
    console.log(`- Contains LO/LR patterns: ${prompt.includes('LO/LR PATTERNS') ? '✅' : '❌'}`);
    console.log(`- Contains specific extraction instructions: ${prompt.includes('Extract') ? '✅' : '❌'}`);
    
    return {
        promptLength: fullPrompt.length,
        estimatedTokens: Math.ceil(fullPrompt.length / 4),
        hasLOLRPatterns: prompt.includes('LO/LR PATTERNS')
    };
}

function runTests() {
    console.log('🚀 Starting Permanent Fixed Prompt Tests');
    console.log(`📅 Test Date: ${new Date().toISOString()}`);
    
    // Load raw text files
    const rawTexts = {};
    for (const [contractType, filePath] of Object.entries(testFiles)) {
        console.log(`\n📂 Loading ${contractType} raw text...`);
        rawTexts[contractType] = loadFile(filePath);
        if (rawTexts[contractType]) {
            console.log(`✅ Loaded ${contractType}: ${rawTexts[contractType].length} characters`);
            
            // Show contract type indicators
            if (contractType === 'LO_Contract') {
                const hasQuotation = rawTexts[contractType].includes('ใบเสนอราคา') || rawTexts[contractType].includes('Quotation');
                const hasTenantSelection = rawTexts[contractType].includes('การคัดเลือกผู้เช่า') || rawTexts[contractType].includes('Tenant Selection');
                console.log(`  - Has quotation indicators: ${hasQuotation ? '✅' : '❌'}`);
                console.log(`  - Has tenant selection: ${hasTenantSelection ? '✅' : '❌'}`);
            } else {
                const hasRenewal = rawTexts[contractType].includes('LR') || rawTexts[contractType].includes('ต่ออายุ');
                const hasExistingContract = rawTexts[contractType].includes('สัญญาเดิม') || rawTexts[contractType].includes('Original Contract');
                console.log(`  - Has renewal indicators: ${hasRenewal ? '✅' : '❌'}`);
                console.log(`  - Has existing contract refs: ${hasExistingContract ? '✅' : '❌'}`);
            }
        } else {
            console.log(`❌ Failed to load ${contractType}`);
        }
    }
    
    // Load prompt files
    const prompts = {};
    for (const [promptName, filePath] of Object.entries(promptFiles)) {
        console.log(`\n📝 Loading ${promptName} prompt...`);
        prompts[promptName] = loadFile(filePath);
        if (prompts[promptName]) {
            console.log(`✅ Loaded ${promptName}: ${prompts[promptName].length} characters`);
        } else {
            console.log(`❌ Failed to load ${promptName}`);
        }
    }
    
    // Run tests for each combination
    const results = [];
    
    for (const [contractType, rawText] of Object.entries(rawTexts)) {
        if (!rawText) continue;
        
        console.log(`\n${'*'.repeat(100)}`);
        console.log(`🧪 TESTING ${contractType.toUpperCase()} CONTRACT`);
        console.log(`${'*'.repeat(100)}`);
        
        for (const [promptName, prompt] of Object.entries(prompts)) {
            if (!prompt) continue;
            
            const testName = `${promptName} - ${contractType}`;
            const result = simulateAPICall(prompt, rawText, testName);
            
            results.push({
                contractType,
                promptName,
                ...result
            });
            
            // Add small delay to make output readable
            console.log(`\n⏳ Moving to next test...`);
        }
    }
    
    // Generate summary report
    console.log(`\n${'🎯'.repeat(50)}`);
    console.log('📊 TEST SUMMARY REPORT');
    console.log(`${'🎯'.repeat(50)}`);
    
    console.log(`\n📈 Results Overview:`);
    console.log(`- Total tests run: ${results.length}`);
    console.log(`- Contract types tested: ${Object.keys(rawTexts).length}`);
    console.log(`- Prompt types tested: ${Object.keys(prompts).length}`);
    
    console.log(`\n📏 Token Usage Analysis:`);
    const maxTokens = Math.max(...results.map(r => r.estimatedTokens));
    const minTokens = Math.min(...results.map(r => r.estimatedTokens));
    const avgTokens = Math.round(results.reduce((sum, r) => sum + r.estimatedTokens, 0) / results.length);
    
    console.log(`- Maximum tokens: ${maxTokens.toLocaleString()}`);
    console.log(`- Minimum tokens: ${minTokens.toLocaleString()}`);
    console.log(`- Average tokens: ${avgTokens.toLocaleString()}`);
    console.log(`- Claude-3 Sonnet limit: 200,000 tokens`);
    console.log(`- All tests within limits: ${maxTokens < 200000 ? '✅' : '❌'}`);
    
    console.log(`\n🔍 Pattern Analysis:`);
    const testsWithPatterns = results.filter(r => r.hasLOLRPatterns).length;
    console.log(`- Tests with LO/LR patterns: ${testsWithPatterns}/${results.length}`);
    console.log(`- Pattern coverage: ${Math.round((testsWithPatterns / results.length) * 100)}%`);
    
    console.log(`\n📋 Detailed Results:`);
    results.forEach(result => {
        console.log(`\n${result.contractType} → ${result.promptName}:`);
        console.log(`  • Tokens: ${result.estimatedTokens.toLocaleString()}`);
        console.log(`  • LO/LR Patterns: ${result.hasLOLRPatterns ? '✅' : '❌'}`);
        console.log(`  • Status: ${result.estimatedTokens < 200000 ? '✅ Ready' : '❌ Too large'}`);
    });
    
    // Recommendations
    console.log(`\n💡 RECOMMENDATIONS:`);
    
    if (maxTokens > 150000) {
        console.log(`⚠️  Some prompts are quite large (${maxTokens.toLocaleString()} tokens)`);
        console.log(`   Consider splitting large prompts if timeout issues occur`);
    }
    
    if (testsWithPatterns < results.length) {
        console.log(`⚠️  Some prompts missing LO/LR patterns`);
        console.log(`   Update remaining prompts to handle both contract types`);
    }
    
    const largestTest = results.find(r => r.estimatedTokens === maxTokens);
    if (largestTest) {
        console.log(`📊 Largest test: ${largestTest.contractType} → ${largestTest.promptName}`);
        console.log(`   Use this for stress testing`);
    }
    
    console.log(`\n✅ Test completed successfully!`);
    console.log(`📝 Next steps: Run actual API calls with these prompts to validate extraction`);
    
    return results;
}

// Execute tests
if (require.main === module) {
    try {
        runTests();
    } catch (error) {
        console.error('💥 Test execution failed:', error);
        process.exit(1);
    }
}

module.exports = { runTests, simulateAPICall };