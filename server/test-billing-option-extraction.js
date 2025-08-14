// Test script to verify billing option extraction patterns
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

function testBillingOptionExtraction(text) {
    console.log("Testing billing option extraction patterns...\n");
    
    // Pattern 1: Look for "Billing Option:" followed by the value
    const pattern1 = /Billing Option:\s*\n?\s*([^\n]+)/i;
    const match1 = text.match(pattern1);
    console.log("Pattern 1 - Direct 'Billing Option:' match:", match1 ? match1[1].trim() : "No match");
    
    // Pattern 2: Look for "Recurring Billing" section context
    const recurringBillingSection = text.match(/Recurring Billing[\s\S]*?(?=\n\w|\n\n|\s{2,}\w)/i);
    if (recurringBillingSection) {
        console.log("Pattern 2 - Found Recurring Billing section:");
        console.log(recurringBillingSection[0]);
        
        // Within this section, extract the billing option
        const billingOptionInSection = recurringBillingSection[0].match(/(?:Calendar Month|Anniversary Month)/i);
        console.log("Billing option found in section:", billingOptionInSection ? billingOptionInSection[0] : "No match");
    }
    
    // Pattern 3: Look for Calendar Month or Anniversary Month in proximity to billing keywords
    const billingContext = /(?:billing|recurring)[\s\S]{0,200}(Calendar Month|Anniversary Month)/i;
    const match3 = text.match(billingContext);
    console.log("Pattern 3 - Context-based match:", match3 ? match3[1] : "No match");
    
    // Pattern 4: Simple search for the options
    const calendarMatch = text.match(/Calendar Month/i);
    const anniversaryMatch = text.match(/Anniversary Month/i);
    console.log("Pattern 4 - Direct text search:");
    console.log("  Calendar Month found:", !!calendarMatch);
    console.log("  Anniversary Month found:", !!anniversaryMatch);
    
    if (calendarMatch && !anniversaryMatch) {
        console.log("  Conclusion: Calendar Month is the selection");
    } else if (anniversaryMatch && !calendarMatch) {
        console.log("  Conclusion: Anniversary Month is the selection");
    } else if (calendarMatch && anniversaryMatch) {
        console.log("  Both options present - need to determine which is selected");
        
        // Check which appears first after "Billing Option:"
        const billingOptionIndex = text.indexOf("Billing Option:");
        if (billingOptionIndex !== -1) {
            const afterBillingOption = text.substring(billingOptionIndex);
            const calendarIndex = afterBillingOption.indexOf("Calendar Month");
            const anniversaryIndex = afterBillingOption.indexOf("Anniversary Month");
            
            if (calendarIndex !== -1 && (anniversaryIndex === -1 || calendarIndex < anniversaryIndex)) {
                console.log("  Calendar Month appears first after 'Billing Option:' - likely selected");
            } else if (anniversaryIndex !== -1) {
                console.log("  Anniversary Month appears first after 'Billing Option:' - likely selected");
            }
        }
    }
}

testBillingOptionExtraction(testText);