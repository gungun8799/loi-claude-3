// Test script to check if Lotus LLM API is currently working
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const LOTUS_LLM_URL = 'https://api-cpxis.lotuss.com/llm/v1/chat/completions';
const LOTUS_API_KEY = 'accounting.lotuss.F51DAF28FD6422DDF3CD864F833CC';

async function testLotusAPI() {
  console.log('🧪 Testing Lotus LLM API availability...\n');
  
  // Use the working format that disables thinking mode
  const testMessage = {
    model: 'default',
    messages: [
      {
        role: 'system',
        content: 'You are a helpful assistant. Respond with a simple JSON object.'
      },
      {
        role: 'user', 
        content: 'Test message. Please respond with: {"status": "working", "message": "API is functional"}'
      }
    ],
    temperature: 0.1,
    max_tokens: 100,
    chat_template_kwargs: {"enable_thinking": false}
  };

  console.log('📡 Sending test request to Lotus LLM (thinking mode disabled)...');
  console.log('URL:', LOTUS_LLM_URL);
  console.log('Request body:', JSON.stringify(testMessage, null, 2));
  
  try {
    const startTime = Date.now();
    
    const response = await axios.post(LOTUS_LLM_URL, testMessage, {
      headers: {
        'Authorization': `Bearer ${LOTUS_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000 // 30 second timeout
    });
    
    const endTime = Date.now();
    const responseTime = endTime - startTime;
    
    console.log('✅ SUCCESS: Lotus LLM API is working!');
    console.log('⏱️  Response time:', responseTime + 'ms');
    console.log('📊 Status code:', response.status);
    
    const content = response.data.choices[0].message.content;
    console.log('📨 Contains <think> tags:', content.includes('<think>'));
    console.log('💬 Message content:', content);
    
    // Check if response contains expected content
    try {
      const parsed = JSON.parse(content);
      if (parsed.status === 'working') {
        console.log('🎉 API responded correctly with expected JSON format!');
      } else {
        console.log('⚠️  API responded but not with expected content');
      }
    } catch (e) {
      console.log('⚠️  API responded but content is not valid JSON');
    }
    
  } catch (error) {
    console.log('❌ FAILED: Lotus LLM API is not working');
    console.log('Error type:', error.constructor.name);
    console.log('Error message:', error.message);
    
    if (error.response) {
      console.log('📊 HTTP Status:', error.response.status);
      console.log('📊 Status text:', error.response.statusText);
      console.log('📨 Response data:', error.response.data);
    }
  }
  
  console.log('\n🏁 Test completed');
}

// Run the test
testLotusAPI().catch(console.error);