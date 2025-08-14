#!/usr/bin/env node
// Simple Lotus LLM Test Script
// Usage: node test-lotus-prompt.js

import axios from 'axios';
import readline from 'readline';

const LOTUS_LLM_URL = 'https://api-cpxis.lotuss.com/llm/v1/chat/completions';
const LOTUS_API_KEY = 'accounting.lotuss.F51DAF28FD6422DDF3CD864F833CC';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

function askMultilineInput(prompt) {
  return new Promise((resolve) => {
    console.log(prompt);
    console.log('(Press Ctrl+D when finished, or type "END" on a new line)');
    
    let input = '';
    process.stdin.setEncoding('utf8');
    
    const onData = (chunk) => {
      if (chunk.trim() === 'END') {
        process.stdin.off('data', onData);
        resolve(input.trim());
      } else {
        input += chunk;
      }
    };
    
    const onEnd = () => {
      process.stdin.off('data', onData);
      process.stdin.off('end', onEnd);
      resolve(input.trim());
    };
    
    process.stdin.on('data', onData);
    process.stdin.on('end', onEnd);
  });
}

async function testWithLotusLLM(prompt, rawText) {
  try {
    console.log('\n🚀 Sending to Lotus LLM...\n');
    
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

    const response = await axios.post(LOTUS_LLM_URL, payload, {
      headers: {
        'Authorization': `Bearer ${LOTUS_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000
    });

    const result = response.data.choices[0].message.content.trim();
    
    console.log('═══════════════════════════════════════');
    console.log('🔮 LOTUS LLM RESPONSE:');
    console.log('═══════════════════════════════════════');
    console.log(result);
    console.log('═══════════════════════════════════════\n');
    
    // Try to parse as JSON if possible
    try {
      const jsonResult = JSON.parse(result);
      console.log('✅ Valid JSON detected!');
      console.log('📋 Formatted JSON:');
      console.log(JSON.stringify(jsonResult, null, 2));
    } catch (e) {
      console.log('ℹ️  Response is not JSON format');
    }
    
    return result;
    
  } catch (error) {
    console.error('❌ Error with Lotus LLM:', error.response?.data || error.message);
    return null;
  }
}

async function main() {
  console.log('🧪 Lotus LLM Test Script');
  console.log('========================\n');
  
  while (true) {
    try {
      console.log('\n📝 Enter your prompt:');
      const prompt = await askMultilineInput('Paste your prompt here:');
      
      if (!prompt.trim()) {
        console.log('❌ Empty prompt. Please try again.');
        continue;
      }
      
      console.log('\n📄 Enter your raw text:');
      const rawText = await askMultilineInput('Paste your raw text here:');
      
      if (!rawText.trim()) {
        console.log('❌ Empty raw text. Please try again.');
        continue;
      }
      
      await testWithLotusLLM(prompt, rawText);
      
      const continueTest = await askQuestion('\n🔄 Test another prompt? (y/n): ');
      if (continueTest.toLowerCase() !== 'y' && continueTest.toLowerCase() !== 'yes') {
        break;
      }
      
    } catch (error) {
      console.error('❌ Error:', error.message);
    }
  }
  
  console.log('\n👋 Thank you for using Lotus LLM Test Script!');
  rl.close();
  process.exit(0);
}

// Handle Ctrl+C gracefully
process.on('SIGINT', () => {
  console.log('\n\n👋 Goodbye!');
  rl.close();
  process.exit(0);
});

main().catch(console.error);