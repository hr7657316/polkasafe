
## 📦 Development Installation

```bash
cd polkasafefrontend
npm install
```

# 🔐 PolkaSafe

**Platform for sharing sensitive data securely and simply using Polkadot blockchain.**

---

## 🏗️ System Architecture

```mermaid
graph TB
    subgraph "Frontend (Next.js)"
        A[User Interface] --> B[MetaMask Integration]
        A --> C[Encryption Engine]
        B --> D[Wallet Connection]
        C --> E[ECIES Encryption]
    end
    
    subgraph "Blockchain Layer"
        F[Moonbase Alpha Network] --> G[PolkaSafe Smart Contract]
        G --> H[Message Storage]
        G --> I[Public Key Registry]
    end
    
    subgraph "Data Flow"
        J[User Input] --> K[Local Encryption]
        K --> L[MetaMask Signing]
        L --> M[Blockchain Transaction]
        M --> N[Encrypted Storage]
    end
    
    subgraph "Message Retrieval"
        O[Recipient Wallet] --> P[Fetch from Contract]
        P --> Q[Local Decryption]
        Q --> R[Display Content]
    end
    
    A --> J
    D --> L
    E --> K
    M --> G
    H --> P
    I --> D
    N --> H
```

### Architecture Components:

1. **Frontend Layer**
   - **Next.js Application**: Modern React-based UI
   - **MetaMask Integration**: Wallet connection and transaction signing
   - **ECIES Encryption**: Client-side encryption/decryption

2. **Blockchain Layer**
   - **Moonbase Alpha**: Polkadot parachain testnet
   - **Smart Contract**: Message storage and public key management
   - **On-chain Storage**: Encrypted messages up to 500KB

3. **Security Flow**
   - **Local Encryption**: Data encrypted before leaving browser
   - **Public Key Exchange**: Automatic key registration and validation
   - **Private Decryption**: Only recipient can decrypt with their private key

## 🔄 Message Flow Diagram

```mermaid
sequenceDiagram
    participant U as User (Sender)
    participant M as MetaMask
    participant F as Frontend
    participant C as Smart Contract
    participant R as Recipient
    
    Note over U,R: Message Sending Process
    U->>F: Connect Wallet
    F->>M: Request Connection
    M-->>F: Wallet Connected
    
    U->>F: Enter recipient address
    F->>C: Fetch recipient's public key
    C-->>F: Return public key
    
    U->>F: Compose message/upload image
    F->>F: Encrypt content with recipient's public key
    
    F->>M: Request transaction signature
    M->>U: Confirm transaction
    U-->>M: Approve transaction
    M->>C: Send encrypted message
    C-->>F: Transaction confirmed
    
    Note over U,R: Message Receiving Process
    R->>F: Connect wallet & check inbox
    F->>C: Fetch messages for recipient
    C-->>F: Return encrypted messages
    
    F->>M: Request decryption signature
    M->>R: Sign decryption request
    R-->>M: Approve signature
    F->>F: Decrypt message with private key
    F-->>R: Display decrypted content
```

---

## 📌 Main Idea

PolkaSafe allows any user to share confidential information using browser cryptography, decentralized storage (IPFS), and smart contracts on the Polkadot network. All information is encrypted before being sent and only authorized recipients can access it.

---

## 🚀 How It Works?

1. The user accesses the platform and connects their wallet.
2. They are shown their dashboard with:
   - **📥 Inbox**: received messages.
   - **📤 Sent**: sent messages.
3. If they haven't made their `public key` public yet, they are asked to do so in order to receive messages.
4. To send sensitive data:
   - Click on **"Compose Message"**.
   - Write your message or upload images to share.
   - Enter the recipient's wallet address.
   - The information is **encrypted in the frontend** with the recipient's public key.
   - The encrypted content is saved in a **smart contract** on the blockchain.
6. Recipients can decrypt and view the content securely using their private key.

---

## 📋 Contract Information

- **Contract Address**: `0xE48b7351ea11A366509203C508E0222D3B428a34`
- **Network**: Moonbase Alpha Testnet
- **Chain ID**: 1287
- **RPC URL**: `https://rpc.api.moonbase.moonbeam.network`
- **Explorer**: [View on Moonscan](https://moonbase.moonscan.io/address/0xE48b7351ea11A366509203C508E0222D3B428a34)

---

## 🚀 Getting Started

### Prerequisites
- MetaMask wallet installed
- Some DEV tokens for Moonbase Alpha (get from [faucet](https://apps.moonbeam.network/moonbase-alpha/faucet/))

### Frontend Setup
```bash
cd polkasafefrontend
npm install
npm run dev
```

### Usage
1. Open http://localhost:3000
2. Connect your MetaMask wallet
3. Switch to Moonbase Alpha network
3. Start sending secure messages!

---

## 🛠️ Technical Architecture

```mermaid
graph LR
    subgraph "Client Side"
        UI[React Components]
        ENC[ECIES Encryption]
        META[MetaMask Connector]
        ETHERS[Ethers.js Provider]
    end
    
    subgraph "Smart Contract"
        CONTRACT[PolkaSafe Contract]
        MESSAGES[Message Storage]
        PUBKEYS[Public Key Registry]
        EVENTS[Event Emissions]
    end
    
    subgraph "Network"
        MOONBASE[Moonbase Alpha]
        RPC[RPC Endpoint]
        EXPLORER[Block Explorer]
    end
    
    UI --> ENC
    UI --> META
    META --> ETHERS
    ETHERS --> RPC
    RPC --> MOONBASE
    MOONBASE --> CONTRACT
    CONTRACT --> MESSAGES
    CONTRACT --> PUBKEYS
    CONTRACT --> EVENTS
    EVENTS --> UI
    
    style CONTRACT fill:#e1f5fe
    style ENC fill:#f3e5f5
    style META fill:#fff3e0
    style MOONBASE fill:#e8f5e8
```

### Key Integration Points:

- **Frontend ↔ MetaMask**: Wallet connection, transaction signing, message decryption
- **MetaMask ↔ Blockchain**: Transaction broadcasting, balance queries, network switching  
- **Smart Contract ↔ Storage**: Encrypted message persistence, public key management
- **Encryption Layer**: Client-side ECIES encryption ensures end-to-end security

---

## 🧩 Key Features

- 🔒 **End-to-end encryption**: data is encrypted locally before transmission
- 🖼️ **Image sharing**: secure upload and sharing of images with encryption
- 💬 **Text messaging**: send encrypted text messages to any wallet address
- 🔐 **MetaMask integration**: seamless wallet connection and message signing
- 🌐 **Blockchain storage**: messages stored securely on Moonbeam network
- 📱 **Modern UI**: responsive design with real-time message updates
- 🔑 **Public key management**: automatic key registration and validation

---

## 🛠️ Technologies Used

- **Moonbeam Network** – for smart contracts and blockchain integration.
- **Ethers.js** – for connecting with MetaMask wallets.
- **Client-side Cryptography (ECIES)** – for encrypting data before transmission.
- **Next.js & React** – for the frontend application.
- **TypeScript** – for type-safe development.
- **Tailwind CSS** – for modern UI styling.

---

## 🧪 Usage Example

1. Connect your MetaMask wallet.
2. Register your public key to receive messages.
3. Upload sensitive files or write secure messages.
4. Choose recipients (by wallet address).
5. Messages are encrypted and stored on the blockchain.
6. Recipients can decrypt and view the content securely.

---
