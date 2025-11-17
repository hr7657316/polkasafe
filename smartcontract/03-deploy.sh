#!/bin/bash

# Deploy PolkaSafe contract to Moonbase Alpha

echo "🚀 Deploying PolkaSafe to Moonbase Alpha..."

# Check if .env file exists
if [ ! -f .env ]; then
    echo "❌ .env file not found!"
    echo "Please create .env file with your PRIVATE_KEY"
    echo "Use .env.template as reference"
    exit 1
fi

# Check if dependencies are installed
if [ ! -d node_modules ]; then
    echo "📦 Installing dependencies first..."
    npm install
fi

# Compile contracts
echo "🔨 Compiling contracts..."
npm run compile

# Deploy to Moonbase Alpha
echo "🌙 Deploying to Moonbase Alpha..."
npm run deploy

echo "✅ Deployment completed!"