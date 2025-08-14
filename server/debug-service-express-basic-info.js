import PromptManager from './promptManager.js';

console.log("🔍 Testing service_express basic_info prompt");

const promptManager = new PromptManager();

// Load the basic_info prompt
const prompt = promptManager.loadPrompt('service_express', 'fields', 'basic_info.txt');

console.log("📋 Prompt content preview:");
console.log(prompt.substring(0, 500) + "...");
console.log("\n" + "=".repeat(80) + "\n");

// Test sample data that might be causing issues
const testData = `
สัญญาบริการพื้นที่
Building: 5066 - บมจ. ซีพี แอ็กซ์ตร้า ปากช่อง (5066)
Contract: 5066_LO2401_00123
Customer: นายสมชาย ใจดี
Unit: P1234
Space: 25.5 ตร.ม.
`;

console.log("🧪 Sample contract data:");
console.log(testData);
console.log("\n" + "=".repeat(80) + "\n");

console.log("Expected JSON response should be:");
console.log(`{
  "Building Name": "บมจ. ซีพี แอ็กซ์ตร้า ปากช่อง",
  "Building ID": "5066", 
  "Contract Number": "5066_LO2401_00123",
  "Customer Name": "นายสมชาย ใจดี",
  "Unit ID": "P1234",
  "Space (NLA)": "25.5",
  "Lease Type": "Service Express"
}`);