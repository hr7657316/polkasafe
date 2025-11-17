# On-Chain Verification Guide for PolkaSafe

## Contract Address
**Moonbase Alpha:** `0x89Ce71355d7ed0B6BbB159D45e2070A9C8A22112`

## Verification Methods

### 1. Moonbase Alpha Explorer
**URL:** https://moonbase.moonscan.io/address/0x89Ce71355d7ed0B6BbB159D45e2070A9C8A22112

**What you can verify:**
- ✅ Contract deployment
- ✅ All transactions (RegisterUserPubKey, sendMessage)
- ✅ Gas usage and costs
- ✅ Input data (encrypted messages)
- ✅ Event logs

### 2. Transaction Hash Verification
1. Copy transaction hash from MetaMask
2. Visit: https://moonbase.moonscan.io/tx/[TX_HASH]
3. View:
   - Transaction status (Success/Failed)
   - Block number and timestamp
   - Gas used vs gas limit
   - Input data (your encrypted message in hex)

### 3. Contract Read Functions
Go to Contract → Read Contract on Moonscan:

**Available Read Functions:**
- `getUserPubKey(address)` - Check if address has registered public key
- `hasRegisteredPubKey(address)` - Boolean check for public key
- `GetMyMessages()` - Get all messages for connected address
- `getMyMessages(offset, limit, filters)` - Paginated message retrieval

### 4. Manual Verification via Hardhat Console

```bash
cd smartcontract
npx hardhat console --network moonbase
```

```javascript
// Connect to deployed contract
const PolkaSafe = await ethers.getContractFactory("PolkaSafe");
const contract = PolkaSafe.attach("0x89Ce71355d7ed0B6BbB159D45e2070A9C8A22112");

// Check if your address has public key
const hasKey = await contract.hasRegisteredPubKey("YOUR_ADDRESS");
console.log("Has public key:", hasKey);

// Get your public key
const pubKey = await contract.getUserPubKey("YOUR_ADDRESS");
console.log("Public key:", pubKey);

// Get your messages
const messages = await contract.GetMyMessages();
console.log("Messages:", messages);
```

### 5. Direct RPC Calls

```bash
# Check contract exists
curl -X POST https://rpc.api.moonbase.moonbeam.network \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "eth_getCode",
    "params": ["0x89Ce71355d7ed0B6BbB159D45e2070A9C8A22112", "latest"],
    "id": 1
  }'
```

## What Each Transaction Shows

### RegisterUserPubKey Transaction
- **Function:** `RegisterUserPubKey(string)`
- **Input Data:** Your public key (64 bytes hex)
- **Gas Used:** ~50,000-80,000
- **Events:** UserPubKeyRegistered event

### SendMessage Transaction  
- **Function:** `sendMessage(address,string,uint64,uint8)`
- **Input Data:** Recipient address + encrypted message
- **Gas Used:** ~100,000-150,000
- **Events:** MessageSent event

## Verification Checklist

✅ **Contract deployed** - Check deployment transaction
✅ **Public key registered** - Verify RegisterUserPubKey transaction
✅ **Message sent** - Verify sendMessage transaction
✅ **Message encrypted** - Input data should be unreadable
✅ **Events emitted** - Check transaction logs for events
✅ **Gas usage reasonable** - Not excessive gas consumption

## Security Verification

🔒 **Message Privacy:**
- Input data is encrypted (looks like random hex)
- Only recipient can decrypt
- No plain text visible on blockchain

🔒 **Address Privacy:**
- Sender/recipient addresses are visible (this is normal)
- Message content is encrypted
- Metadata like timestamp is visible

## Live Monitoring

You can bookmark your contract page to monitor:
- https://moonbase.moonscan.io/address/0x89Ce71355d7ed0B6BbB159D45e2070A9C8A22112

This shows real-time:
- New transactions
- Contract interactions
- Message activity