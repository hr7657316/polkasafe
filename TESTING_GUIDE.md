# PolkaSafe Testing Guide

## Setup Test Accounts

1. **Account A (Sender)**: Your current account with DEV tokens
2. **Account B (Receiver)**: Create a new MetaMask account

### Create Second Account:
1. Open MetaMask
2. Click account avatar → "Add account or hardware wallet"
3. Create "Account 2"
4. Send some DEV tokens from Account 1 to Account 2 (for gas fees)

## Testing Workflow

### Phase 1: Register Public Keys

1. **Account A (http://localhost:3000)**:
   - Connect wallet
   - Click "Make my key public"
   - Approve transaction
   - ✅ Should show "Public key registered successfully"

2. **Switch to Account B**:
   - Change MetaMask account to Account 2
   - Refresh page
   - Click "Make my key public" 
   - Approve transaction
   - ✅ Both accounts now have public keys on-chain

### Phase 2: Send Encrypted Message

1. **From Account A**:
   - Click "Send Message" button
   - **Recipient Address**: Paste Account B's address (0x...)
   - **Subject**: "Test Message"
   - **Message**: "Hello from PolkaSafe! This is encrypted."
   - Click "Send Encrypted Message"
   - Approve transaction
   - ✅ Message encrypted and sent to blockchain

### Phase 3: Receive Message

1. **Switch to Account B**:
   - Change MetaMask to Account 2
   - Refresh page
   - Check "Inbox" tab
   - ✅ Should see encrypted message from Account A
   - Message will be automatically decrypted using Account B's private key

## Test Scenarios

### 1. Basic Messaging Test
- A → B: "Project update completed"
- B → A: "Thanks for the update!"

### 2. Privacy Test
- Send sensitive info: "Password: 123ABC"
- Verify only recipient can decrypt

### 3. Multiple Messages Test
- Send several messages between accounts
- Check message history and timestamps

## Verification Steps

✅ **Sent Messages Tab**: Shows your outgoing messages
✅ **Inbox Tab**: Shows incoming encrypted messages  
✅ **Message Status**: Delivered/Pending indicators
✅ **Encryption**: Messages encrypted before blockchain storage
✅ **Decryption**: Only recipient can read content

## Troubleshooting

**Issue**: "Invalid address or no public key registered"
**Fix**: Ensure recipient clicked "Make my key public" first

**Issue**: "Transfer request" in MetaMask
**Fix**: App should auto-switch to Moonbase Alpha network

**Issue**: Message not appearing
**Fix**: Refresh page, check network, verify contract address

## Security Features Tested

🔒 **End-to-end encryption**: Messages encrypted before sending
🔒 **On-chain storage**: Encrypted data stored on Moonbase Alpha
🔒 **Private key decryption**: Only recipient can decrypt
🔒 **Anonymous messaging**: No personal data exposed