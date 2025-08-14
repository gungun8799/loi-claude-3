#!/bin/bash

echo "🔧 Starting Field Extraction Tester Server..."
echo "📡 Server will run on http://localhost:5002"
echo "🚀 Field tester interface: http://localhost:5002/field-tester"
echo "⭐ API endpoint: http://localhost:5002/api/test-field-extraction"
echo ""
echo "Press Ctrl+C to stop the server"
echo "========================================="

# Suppress the module type warning for cleaner output
NODE_NO_WARNINGS=1 node server_test.js