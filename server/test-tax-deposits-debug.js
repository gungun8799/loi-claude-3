import PromptManager from './promptManager.js';

console.log("🔍 Testing tax_deposits prompt for Permanent Fixed LO");

const promptManager = new PromptManager();

// Load the comparison prompt
const prompt = promptManager.createComparisonPrompt('tax_deposits', 'permanent_fixed', 'LO2505/00075');

console.log("📋 Prompt content:");
console.log(prompt);
console.log("\n" + "=".repeat(80) + "\n");

// Test sample data
const testData = `
PDF SOURCES:
{"Lease property tax rate": "10.00"}

WEB SOURCES:
{"Lease property tax rate": "NULL"}
`;

console.log("🧪 Test data:");
console.log(testData);
console.log("\n" + "=".repeat(80) + "\n");

console.log("Expected JSON response should be:");
console.log(`[
  {
    "field": "Lease property tax rate", 
    "pdf": "10.00",
    "web": "NULL",
    "match": false,
    "reason": "Tax rule applied: Missing values in either source"
  }
]`);