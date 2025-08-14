#!/usr/bin/env node
// Quick Lotus LLM Test Script
// Usage: 
//   node quick-test-lotus.js "your prompt here" "your raw text here"
//   OR just: node quick-test-lotus.js (for interactive mode)

import axios from 'axios';

const LOTUS_LLM_URL = 'https://api-cpxis.lotuss.com/llm/v1/chat/completions';
const LOTUS_API_KEY = 'accounting.lotuss.F51DAF28FD6422DDF3CD864F833CC';

async function testWithLotusLLM(prompt, rawText) {
  try {
    console.log('🚀 Testing with Lotus LLM...\n');
    
    const payload = {
      model: 'default',
      messages: [
        {
          role: 'user',
          content: `${prompt}

Extract the requested information from this raw text and return in JSON format:

${rawText}`
        }
      ],
      temperature: 0.1,
      max_tokens: 1000,
      chat_template_kwargs: { enable_thinking: false }
    };

    const startTime = Date.now();
    const response = await axios.post(LOTUS_LLM_URL, payload, {
      headers: {
        'Authorization': `Bearer ${LOTUS_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000
    });
    const endTime = Date.now();

    const result = response.data.choices[0].message.content.trim();
    
    console.log('═══════════════════════════════════════');
    console.log('🔮 LOTUS LLM RESPONSE');
    console.log(`⏱️  Response time: ${endTime - startTime}ms`);
    console.log('═══════════════════════════════════════');
    console.log(result);
    console.log('═══════════════════════════════════════\n');
    
    // Try to parse and validate JSON
    try {
      const jsonResult = JSON.parse(result);
      console.log('✅ VALID JSON OUTPUT!');
      console.log('📋 Formatted JSON:');
      console.log(JSON.stringify(jsonResult, null, 2));
      
      // Basic JSON structure analysis
      if (Array.isArray(jsonResult)) {
        console.log(`\n📊 Array with ${jsonResult.length} items`);
      } else if (typeof jsonResult === 'object') {
        console.log(`\n📊 Object with ${Object.keys(jsonResult).length} properties`);
        console.log(`🔑 Keys: ${Object.keys(jsonResult).join(', ')}`);
      }
      
    } catch (e) {
      console.log('❌ NOT VALID JSON');
      console.log('🔧 JSON Parse Error:', e.message);
      
      // Try to extract JSON from response if wrapped in text
      const jsonMatch = result.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
      if (jsonMatch) {
        try {
          const extractedJson = JSON.parse(jsonMatch[0]);
          console.log('🔍 Found JSON within response:');
          console.log(JSON.stringify(extractedJson, null, 2));
        } catch (e2) {
          console.log('❌ Could not extract valid JSON from response');
        }
      }
    }
    
    return result;
    
  } catch (error) {
    console.error('❌ Lotus LLM Error:', error.response?.data || error.message);
    return null;
  }
}

// Main execution
const args = process.argv.slice(2);

if (args.length >= 2) {
  // Command line mode
  const prompt = args[0];
  const rawText = args[1];
  
  console.log('📝 Prompt:', prompt.substring(0, 100) + (prompt.length > 100 ? '...' : ''));
  console.log('📄 Raw text:', rawText.substring(0, 100) + (rawText.length > 100 ? '...' : ''));
  console.log('');
  
  testWithLotusLLM(prompt, rawText);
  
} else {
  // Interactive mode
  console.log('🧪 Quick Lotus LLM Tester');
  console.log('========================');
  console.log('Usage: node quick-test-lotus.js "prompt" "raw text"');
  console.log('Or use the interactive version: node test-lotus-prompt.js');
  console.log('');
  console.log('Example:');
  console.log('node quick-test-lotus.js "Extract name" "John Doe lives here"');
}