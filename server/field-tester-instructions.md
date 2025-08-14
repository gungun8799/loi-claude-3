# 🔧 Field Extraction Tester

A beautiful web interface for testing field extraction without running the full contract processing pipeline.

## 🚀 How to Use

1. **Start the field tester server:**
   ```bash
   cd server
   node server_test.js
   ```
   *(This runs on port 5002, separate from your main server on port 5001)*

2. **Open the field tester:**
   - Go to: http://localhost:5002/field-tester
   - You'll see a beautiful web interface

3. **Configure and test:**
   - **Data Source**: Choose `Web` or `PDF`
   - **Contract Type**: Choose `Service Express` or `Permanent Fixed`  
   - **Raw Text**: Paste your contract data
   - Click **🚀 Extract Fields**

## 📊 What You'll Get

- **Real-time processing** with loading indicators
- **Processing statistics** (time, field count, etc.)
- **Visual field grid** showing all extracted fields
- **Complete JSON output** for detailed analysis
- **Error handling** with detailed error messages

## 🎯 Perfect For

- **Quick testing** of new prompts
- **Debugging** field extraction issues
- **Comparing** web vs PDF extraction
- **Training** team members on field extraction
- **Demo purposes** with clients

## 🔧 Technical Details

- Uses the same `processWithFieldSpecificChunking()` function as your production server
- Supports the new restructured prompts (Service Express with separate web/PDF prompts)
- Real-time processing with Lotus LLM integration
- Responsive design that works on mobile and desktop

## 💡 Tips

- **Large texts**: The interface handles large contract texts efficiently
- **Multiple tests**: You can run multiple tests without restarting
- **Copy results**: Click on the JSON output to select and copy results
- **Mobile friendly**: Works great on tablets and phones for field demos

Enjoy testing your field extractions! 🎉