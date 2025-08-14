# Prompt Restructuring Plan

## Current Structure
```
prompts/
├── service_express/
│   ├── fields/               # Mixed PDF + Web patterns
│   ├── pdf_validation/
│   └── web_validation/
└── permanent_fixed/
    ├── fields/               # Mixed PDF + Web patterns  
    ├── pdf_validation/
    └── web_validation/
```

## New Structure  
```
prompts/
├── service_express/
│   ├── fields_web/           # Web-only extraction patterns
│   ├── fields_pdf/           # PDF-only extraction patterns
│   ├── pdf_validation/       # (unchanged)
│   └── web_validation/       # (unchanged)
└── permanent_fixed/
    ├── fields_web/           # Web-only extraction patterns
    ├── fields_pdf/           # PDF-only extraction patterns
    ├── pdf_validation/       # (unchanged)
    └── web_validation/       # (unchanged)
```

## Files to Restructure

### Service Express Fields:
- [✅] basic_info.txt → fields_web/basic_info.txt + fields_pdf/basic_info.txt
- [✅] tenant_info.txt → fields_web/tenant_info.txt + fields_pdf/tenant_info.txt  
- [✅] lease_terms.txt → fields_web/lease_terms.txt + fields_pdf/lease_terms.txt
- [ ] service_charges.txt → fields_web/service_charges.txt + fields_pdf/service_charges.txt
- [ ] citizen_id.txt → fields_web/citizen_id.txt + fields_pdf/citizen_id.txt
- [ ] signatures.txt → fields_web/signatures.txt + fields_pdf/signatures.txt
- [ ] utilities.txt → fields_web/utilities.txt + fields_pdf/utilities.txt

### Permanent Fixed Fields:
- [ ] basic_info.txt → fields_web/basic_info.txt + fields_pdf/basic_info.txt
- [ ] tenant_info.txt → fields_web/tenant_info.txt + fields_pdf/tenant_info.txt
- [ ] lease_terms.txt → fields_web/lease_terms.txt + fields_pdf/lease_terms.txt
- [ ] service_charges.txt → fields_web/service_charges.txt + fields_pdf/service_charges.txt
- [ ] citizen_id.txt → fields_web/citizen_id.txt + fields_pdf/citizen_id.txt
- [ ] signatures.txt → fields_web/signatures.txt + fields_pdf/signatures.txt
- [ ] utilities.txt → fields_web/utilities.txt + fields_pdf/utilities.txt

## Server.js Changes Required:
1. Update field extraction function calls to use:
   - `fields_web/` for web scraping extraction
   - `fields_pdf/` for PDF extraction
2. Modify prompt path resolution logic
3. Update any hardcoded field paths

## Benefits:
- ✅ Clear separation of web vs PDF extraction logic
- ✅ More maintainable and focused prompts
- ✅ Easier to optimize for specific data sources
- ✅ Reduces prompt confusion and mixed patterns