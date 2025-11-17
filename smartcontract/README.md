# PolkaSafe Smart Contracts

Secure messaging smart contracts for Moonbase Alpha testnet.

## Quick Start

### 1. Install Dependencies
```bash
./01-install_deps.sh
```

### 2. Configure Environment
Create `.env` file with your private key:
```bash
cp .env.template .env
# Edit .env and add your PRIVATE_KEY (without 0x prefix)
```

### 3. Get Testnet Tokens
Visit: https://apps.moonbeam.network/moonbase-alpha/faucet/

### 4. Deploy Contract
```bash
./03-deploy.sh
```

## NPM Scripts

```bash
npm run compile    # Compile contracts
npm run deploy     # Deploy to Moonbase Alpha
npm run clean      # Clean build artifacts
```

## Environment Configuration

Required `.env` variables:
```
PRIVATE_KEY=your_private_key_without_0x_prefix
RPC_URL=https://rpc.api.moonbase.moonbeam.network
```

## Network Details

- **Network**: Moonbase Alpha (Moonbeam Testnet)
- **Chain ID**: 1287
- **RPC URL**: https://rpc.api.moonbase.moonbeam.network
- **Explorer**: https://moonbase.moonscan.io/

## Resources

- [Moonbeam Docs](https://docs.moonbeam.network/)
- [Testnet Faucet](https://apps.moonbeam.network/moonbase-alpha/faucet/)

