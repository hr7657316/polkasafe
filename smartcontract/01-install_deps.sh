#!/bin/bash

# Install dependencies for PolkaSafe project

echo "🔧 Installing dependencies for PolkaSafe..."
echo "📦 Installing project dependencies..."

npm install

echo "✅ Dependencies installed successfully!"
echo ""
echo "Next steps:"
echo "1. Configure your .env file with PRIVATE_KEY"
echo "2. Get testnet tokens from https://apps.moonbeam.network/moonbase-alpha/faucet/"
echo "3. Run 'npm run deploy' to deploy the contract"
