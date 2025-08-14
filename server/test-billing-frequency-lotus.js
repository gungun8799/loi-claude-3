// Test Billing Frequency extraction with Lotus LLM
import axios from 'axios';

const LOTUS_LLM_URL = 'https://api-cpxis.lotuss.com/llm/v1/chat/completions';
const LOTUS_API_KEY = 'accounting.lotuss.F51DAF28FD6422DDF3CD864F833CC';

const prompt = `"Billing Frequency" - **WEB EXTRACTION PATTERNS:**
- Extract the single word after the label (case-insensitive), preserving original case.  
1. Look for "Billing Frequency" (any spacing, underscores, or case) in the "Recurring Billing" section, preferably near "Billing Option" or "Payment Term".  
2. Accept formats like: "BillingFrequency:Monthly", "billing_frequency : weekly", HTML tags ("<label>Billing Frequency:</label><span>Monthly</span>").  
3. Ignore extra spaces, tabs, punctuation, or symbols before/after the value.  
4. Stop at the first space, punctuation, number, or new field label.  
5. Return only the frequency term (e.g., Monthly, Weekly, Quarterly).`;

const rawText = `Property Type:                Mini Supermarket
   
Property Region:                Central
   
Property Sub Type:                Standard Mall
   
Property Class:                Class A
   
Space Type:                Permanent
   
Subject to Unit(s) Availability:                
If checked, system will allow multiple offers for same unit with overlapping period to be submitted and final acceptance is subject to unit availability.
 
 
 Add Delete Refresh Space NLA View Minimum ROS
        Space        NLA        Is Provisional?        NLA Type        Property Area        Property Zone        Space Design Type        Unit Start Date
         All Locations > CPAxtra > บมจ. ซีพี แอ็กซ์ตร้า ซอยโกสิน (1698) > Parking Lot > PP11        4.00        No        Surveyed        Outdoor        Zone A        PF Local - Grab & Go        
                  4.00                                                      
1
1 item(s) total
Recurring Billing  
Billing Option:                
Calendar Month


Anniversary Month

   
Billing Frequency:                Monthly
   
Payment Term:                Due in 7 days
 
Rental Schedule  
Rental Ratio (%):                0.00
   
Lease Property Tax:                
 
Refresh
Period From        Period To        Unit(s)        Gross Rent (p.m.)        Gross Rent (psmpm)        Net Rent (p.m.)        Net Rent (psmpm)        Service Charge - Fixed (psmpm)
20-Jun-2025        19-Jun-2026        PP11        5,000.00        1,250.00        0.00        0.00        1,250.00

Monthly Charges: Yes
Monthly Amount of Charges (Please input Lease Year = 0, if you want to set charges for whole lease period.)   
 Add DeleteConversion Tool
                 Lease Year        Start Date        End Date        Amount        Monthly Amount        Minimum ROS - Monthly Rate (psm)
        Submit         
          
20-Jun-2025
          
19-Jun-2026
         
PSMPM:                1,250.0000
5,000.0000
         300.00
1
1 item(s) total`;

async function testBillingFrequencyExtraction() {
  try {
    console.log('Testing Billing Frequency extraction with Lotus LLM...\n');
    
    const payload = {
      model: 'default',
      messages: [
        {
          role: 'user',
          content: `${prompt}

Extract the Billing Frequency from this raw text:

${rawText}

Return only the extracted frequency term.`
        }
      ],
      temperature: 0.1,
      max_tokens: 50,
      chat_template_kwargs: { enable_thinking: false }
    };

    console.log('Sending request to Lotus LLM...');
    
    const response = await axios.post(LOTUS_LLM_URL, payload, {
      headers: {
        'Authorization': `Bearer ${LOTUS_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000
    });

    const result = response.data.choices[0].message.content.trim();
    
    console.log('=== LOTUS LLM RESPONSE ===');
    console.log(`Extracted Billing Frequency: "${result}"`);
    console.log('==========================\n');
    
    // Analyze the result
    if (result.toLowerCase().includes('monthly')) {
      console.log('✅ SUCCESS: Correctly identified "Monthly" from the text');
    } else {
      console.log('❌ ISSUE: Did not extract "Monthly" as expected');
    }
    
    console.log(`Expected: "Monthly"`);
    console.log(`Got: "${result}"`);
    
    return result;
    
  } catch (error) {
    console.error('Error testing with Lotus LLM:', error.response?.data || error.message);
    return null;
  }
}

testBillingFrequencyExtraction();