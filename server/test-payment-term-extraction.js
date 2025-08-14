// Test script to verify payment term extraction patterns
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

function testPaymentTermExtraction(text) {
    console.log("Testing payment term extraction patterns...\n");
    
    // Pattern 1: Look for "Payment Term:" followed by the value
    const pattern1 = /Payment Term:\s*([^\n\r]+)/i;
    const match1 = text.match(pattern1);
    console.log("Pattern 1 - Direct 'Payment Term:' match:", match1 ? match1[1].trim() : "No match");
    
    // Pattern 2: Look for "Recurring Billing" section context
    const recurringBillingSection = text.match(/Recurring Billing[\s\S]*?(?=\n\w[^:]*\n|\n\n\w)/i);
    if (recurringBillingSection) {
        console.log("Pattern 2 - Found Recurring Billing section:");
        console.log(recurringBillingSection[0]);
        
        // Within this section, extract the payment term
        const paymentTermInSection = recurringBillingSection[0].match(/Payment Term:\s*([^\n\r]+)/i);
        console.log("Payment term found in section:", paymentTermInSection ? paymentTermInSection[1].trim() : "No match");
    }
    
    // Pattern 3: Look for "Due in" phrases
    const dueInPattern = /Due in [^,\n\r]+/i;
    const match3 = text.match(dueInPattern);
    console.log("Pattern 3 - 'Due in' pattern match:", match3 ? match3[0] : "No match");
    
    // Pattern 4: Look for payment terms near billing section
    const paymentTermIndex = text.indexOf("Payment Term:");
    if (paymentTermIndex !== -1) {
        const afterPaymentTerm = text.substring(paymentTermIndex);
        const termMatch = afterPaymentTerm.match(/:\s*([^\n\r]+)/);
        console.log("Pattern 4 - Value after 'Payment Term:':", termMatch ? termMatch[1].trim() : "No match");
    }
    
    // Pattern 5: Look for common payment terms
    const paymentTerms = ['Due in 7 days', 'Due in 30 days', 'Net 30', 'Net 7', 'Immediate', 'COD'];
    const foundTerms = paymentTerms.filter(term => text.toLowerCase().includes(term.toLowerCase()));
    console.log("Pattern 5 - Found payment terms:", foundTerms);
    
    if (foundTerms.length === 1) {
        console.log("Single payment term found:", foundTerms[0]);
    }
}

testPaymentTermExtraction(testText);