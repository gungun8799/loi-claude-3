// Test script to verify rental ratio extraction patterns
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

function testRentalRatioExtraction(text) {
    console.log("Testing rental ratio extraction patterns...\n");
    
    // Pattern 1: Look for "Rental Ratio (%):" followed by the value
    const pattern1 = /Rental Ratio \(%\):\s*([^\n\r]+)/i;
    const match1 = text.match(pattern1);
    console.log("Pattern 1 - Direct 'Rental Ratio (%):' match:", match1 ? match1[1].trim() : "No match");
    
    // Pattern 2: Look for "Rental Schedule" section context
    const rentalScheduleSection = text.match(/Rental Schedule[\s\S]*?(?=\n\w[^:]*\n|\nRefresh)/i);
    if (rentalScheduleSection) {
        console.log("Pattern 2 - Found Rental Schedule section:");
        console.log(rentalScheduleSection[0]);
        
        // Within this section, extract the rental ratio
        const rentalRatioInSection = rentalScheduleSection[0].match(/Rental Ratio \(%\):\s*([^\n\r]+)/i);
        console.log("Rental ratio found in section:", rentalRatioInSection ? rentalRatioInSection[1].trim() : "No match");
    }
    
    // Pattern 3: Look for percentage values near "Rental Ratio"
    const ratioContext = /(?:rental.*ratio)[\s\S]{0,50}([0-9]+\.?[0-9]*)/i;
    const match3 = text.match(ratioContext);
    console.log("Pattern 3 - Context-based numeric match:", match3 ? match3[1] : "No match");
    
    // Pattern 4: Look for rental ratio after Rental Schedule
    const rentalRatioIndex = text.indexOf("Rental Ratio");
    if (rentalRatioIndex !== -1) {
        const afterRentalRatio = text.substring(rentalRatioIndex);
        const ratioMatch = afterRentalRatio.match(/:\s*([^\n\r]+)/);
        console.log("Pattern 4 - Value after 'Rental Ratio':", ratioMatch ? ratioMatch[1].trim() : "No match");
    }
    
    // Pattern 5: Look for percentage patterns
    const percentagePattern = /Rental Ratio[^:]*:\s*([0-9]+\.?[0-9]*)/i;
    const match5 = text.match(percentagePattern);
    console.log("Pattern 5 - Percentage extraction:", match5 ? match5[1] : "No match");
    
    // Pattern 6: Extract just the numeric value
    const numericPattern = /Rental Ratio[^:]*:\s*([0-9]+\.?[0-9]*)/i;
    const match6 = text.match(numericPattern);
    if (match6) {
        const numericValue = parseFloat(match6[1]);
        console.log("Pattern 6 - Numeric value conversion:", numericValue);
        console.log("Pattern 6 - As integer (if whole number):", numericValue === 0 ? "0" : numericValue.toString());
    }
}

testRentalRatioExtraction(testText);