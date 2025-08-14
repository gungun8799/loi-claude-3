// Test script to verify billing frequency extraction patterns
const testText = `Property Type:        Mini Supermarket
   
Property Region:        Central
   
Property Sub Type:        Standard Mall
   
Property Class:        Class A
   
Space Type:        Permanent
   
Subject to Unit(s) Availability:        
If checked, system will allow multiple offers for same unit with overlapping period to be submitted and final acceptance is subject to unit availability.
 
 
 Add Delete Refresh Space NLA View Minimum ROS
    Space    NLA    Is Provisional?    NLA Type    Property Area    Property Zone    Space Design Type    Unit Start Date
     All Locations > CPAxtra > บมจ. ซีพี แอ็กซ์ตร้า ซอยโกสิน (1698) > Parking Lot > PP11    4.00    No    Surveyed    Outdoor    Zone A    PF Local - Grab & Go    
          4.00                              
1
1 item(s) total
Recurring Billing  
Billing Option:        
Calendar Month


Anniversary Month

   
Billing Frequency:        Monthly
   
Payment Term:        Due in 7 days
 
Rental Schedule  
Rental Ratio (%):        0.00
   
Lease Property Tax:        
 
Refresh
Period From    Period To    Unit(s)    Gross Rent (p.m.)    Gross Rent (psmpm)    Net Rent (p.m.)    Net Rent (psmpm)    Service Charge - Fixed (psmpm)
20-Jun-2025    19-Jun-2026    PP11    5,000.00    1,250.00    0.00    0.00    1,250.00

Monthly Charges: Yes
Monthly Amount of Charges (Please input Lease Year = 0, if you want to set charges for whole lease period.)   
 Add DeleteConversion Tool
         Lease Year    Start Date    End Date    Amount    Monthly Amount    Minimum ROS - Monthly Rate (psm)
    Submit     
      
20-Jun-2025
      
19-Jun-2026
     
PSMPM:        1,250.0000
5,000.0000
     300.00
1
1 item(s) total`;

function testBillingFrequencyExtraction(text) {
    console.log("Testing billing frequency extraction patterns...\n");
    
    // Pattern 1: Look for "Billing Frequency:" followed by the value
    const pattern1 = /Billing Frequency:\s*([^\n\r]+)/i;
    const match1 = text.match(pattern1);
    console.log("Pattern 1 - Direct 'Billing Frequency:' match:", match1 ? match1[1].trim() : "No match");
    
    // Pattern 2: Look for "Recurring Billing" section context
    const recurringBillingSection = text.match(/Recurring Billing[\s\S]*?(?=\n\w[^:]*\n|\n\n\w)/i);
    if (recurringBillingSection) {
        console.log("Pattern 2 - Found Recurring Billing section:");
        console.log(recurringBillingSection[0]);
        
        // Within this section, extract the billing frequency
        const billingFrequencyInSection = recurringBillingSection[0].match(/Billing Frequency:\s*([^\n\r]+)/i);
        console.log("Billing frequency found in section:", billingFrequencyInSection ? billingFrequencyInSection[1].trim() : "No match");
    }
    
    // Pattern 3: Look for "Monthly" in proximity to billing keywords
    const billingContext = /(?:billing|frequency)[\s\S]{0,100}(Monthly|Weekly|Quarterly|Annually)/i;
    const match3 = text.match(billingContext);
    console.log("Pattern 3 - Context-based match:", match3 ? match3[1] : "No match");
    
    // Pattern 4: Look for frequency terms near billing section
    const billingFrequencyIndex = text.indexOf("Billing Frequency:");
    if (billingFrequencyIndex !== -1) {
        const afterBillingFrequency = text.substring(billingFrequencyIndex);
        const frequencyMatch = afterBillingFrequency.match(/:\s*([^\n\r]+)/);
        console.log("Pattern 4 - Value after 'Billing Frequency:':", frequencyMatch ? frequencyMatch[1].trim() : "No match");
    }
    
    // Pattern 5: Look for common frequency terms
    const frequencies = ['Monthly', 'Weekly', 'Quarterly', 'Annually', 'Yearly'];
    const foundFrequencies = frequencies.filter(freq => text.includes(freq));
    console.log("Pattern 5 - Found frequency terms:", foundFrequencies);
    
    if (foundFrequencies.length === 1) {
        console.log("Single frequency term found:", foundFrequencies[0]);
    }
}

testBillingFrequencyExtraction(testText);