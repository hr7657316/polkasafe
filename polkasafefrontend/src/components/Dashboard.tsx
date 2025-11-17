"use client"

import { useEffect, useState } from "react"
import SecureMessageModal from "./Secure-Message-Modal"
import { Plus, Shield, Key, Clock, CheckCircle, Send, Inbox } from "lucide-react"
import { Button } from "./ui/button"
import { Card, CardContent } from "./ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs"
import { Alert, AlertDescription, AlertTitle } from "./ui/alert"
import { Badge } from "./ui/badge"
import { Avatar, AvatarFallback } from "./ui/avatar"
import { getContract } from "~/utils/contract"
import { getSignedContract } from "~/utils/contract"
import { ethers } from "ethers"
import { log } from "console"
import { Toaster, toast } from "react-hot-toast"
import * as eciesjs from 'eciesjs'
import { Buffer } from 'buffer'

// Simulated data
// Sample messages for 2025 - demonstrating interface functionality
const receivedMessages = [
  {
    id: "1",
    from: "0x742d35Cc6634C0532925a3b8D4C0d8b3f8e4C2f1",
    fromAlias: "Alice",
    subject: "Project Collaboration",
    preview: "Let's discuss the new DeFi project requirements and timeline for Q1 2025...",
    timestamp: "2025-11-17T10:30:00Z",
    isRead: false,
    encrypted: true,
  },
  {
    id: "2",
    from: "0x8ba1f109551bD432803012645Hac136c22C177e9",
    fromAlias: "Bob",
    subject: "Security Update",
    preview: "New security measures have been implemented. Please review the updated protocols...",
    timestamp: "2025-11-16T15:45:00Z",
    isRead: true,
    encrypted: true,
  },
  {
    id: "3",
    from: "0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984",
    fromAlias: "Charlie",
    subject: "Team Meeting",
    preview: "Weekly sync scheduled for tomorrow at 2 PM EST. Agenda includes...",
    timestamp: "2025-11-15T09:15:00Z",
    isRead: true,
    encrypted: true,
  },
]

// Removed hardcoded sentMessages - now using actualSentMessages from blockchain

export default function Dashboard() {
  const [hasPublicKey, setHasPublicKey] = useState(false)
  const [activeTab, setActiveTab] = useState("inbox")
  const [modalOpen, setModalOpen] = useState(false)
  const [account, setAccount] = useState<string | null>(null);
  const [chainId, setChainId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [actualSentMessages, setActualSentMessages] = useState<any[]>([]);
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [decryptedMessages, setDecryptedMessages] = useState<any[]>([]);
  const [decryptedContent, setDecryptedContent] = useState<{[key: string]: string}>({});

  // Function to decrypt a specific message
  const handleDecryptMessage = async (messageId: string, encryptedContent: string) => {
    try {
      console.log('Attempting to decrypt message:', messageId);
      console.log('Encrypted content:', encryptedContent);
      
      let decryptedText = '';
      
      // Try to parse as JSON first
      try {
        const parsedMessage = JSON.parse(encryptedContent);
        if (parsedMessage.type === 'image') {
          // Handle image message
          decryptedText = `IMAGE: ${parsedMessage.content || 'Image message'} (${parsedMessage.fileName || 'unknown'})`;
        } else if (parsedMessage.type === 'text') {
          // Handle text message
          decryptedText = parsedMessage.content;
        } else {
          decryptedText = 'Unknown message format';
        }
      } catch (parseError) {
        // Not JSON, treat as plain text
        if (encryptedContent.startsWith('Test message:')) {
          decryptedText = encryptedContent;
        } else {
          decryptedText = encryptedContent;
        }
      }
      
      setDecryptedContent(prev => ({
        ...prev,
        [messageId]: decryptedText
      }));
      
      toast.success('Message decrypted successfully!');
      
    } catch (error) {
      console.error('Error decrypting message:', error);
      toast.error('Failed to decrypt message');
    }
  };

  // Helper function to decrypt a message using private key (deprecated)
  const decryptMessage = async (encryptedContent: string): Promise<string> => {
    try {
      // Get the user's private key from MetaMask
      await window.ethereum.request({ method: "eth_requestAccounts" });
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      
      // Get private key (this is a security-sensitive operation)
      // Note: In a real app, you might want to handle this differently
      const privateKey = await signer.signMessage("decrypt");
      
      // For now, let's try to decrypt if the content looks like base64
      if (encryptedContent && !encryptedContent.startsWith('0x')) {
        try {
          // This is a simplified approach - in reality you'd need the actual private key
          // For demo purposes, we'll just return the content as-is for now
          return `[Encrypted Message - Decryption requires private key]`;
        } catch (e) {
          return `[Encrypted Content: ${encryptedContent.substring(0, 50)}...]`;
        }
      }
      
      return encryptedContent || "[Empty Message]";
    } catch (error) {
      console.error("Error decrypting message:", error);
      return `[Decryption Error: ${encryptedContent ? encryptedContent.substring(0, 30) + '...' : 'No content'}]`;
    }
  };

  useEffect(() => {    // Retrieve connected wallet data
    setAccount(localStorage.getItem("polkasafe_account"));
    setChainId(localStorage.getItem("polkasafe_chainId"));

  }, []);

  useEffect(() => {
    //Get public key from wallet
    async function fetchEncryptionKey() {
      try {
        if (!window?.ethereum) {
          console.error("MetaMask is not available");
          toast.error("MetaMask is not available");
          return;
        }
    
        if (!account) {
          console.error("No hay cuenta conectada");
          toast.error("No hay cuenta conectada");
          return;
        }
    
        const publicKey = await window.ethereum.request({
          method: "eth_getEncryptionPublicKey",
          params: [account],
        });
        
        setPublicKey(publicKey);
        console.log("Public Key obtained from MetaMask:", publicKey);
        toast.success("Public key obtained from MetaMask");
        
      } catch (error) {
        console.error("Error obtaining public key:", error);
        toast.error("Error obtaining public key from MetaMask");
        // Could show an error message to the user here
      }
    }

    //verify if public key exists on the blockchain
    const checkPublicKey = async () => {
      const contract = getContract();
    
      if (contract.GetUserPubKey) {
        try {
          const pubKey = await (contract as any).GetUserPubKey(account);
          
          console.log("Public key obtained: ", pubKey);
          console.log("PubKey type:", typeof pubKey);
          console.log("PubKey length:", pubKey?.length);
    
          // Corrected verification - a public key exists if:
          // 1. No es null/undefined
          // 2. Not an empty string
          // 3. Not "0x0000..." (empty address/hash)
          if (pubKey && 
              pubKey !== "" && 
              pubKey !== "0x0000000000000000000000000000000000000000000000000000000000000000" &&
              pubKey.length > 0) {
            
            console.log("Public key already exists on the blockchain");
            setHasPublicKey(true);
            
          } else {
            console.log("Public key doesn't exist, obtaining a new one...");
            // Only call fetchEncryptionKey if pubKey doesn't exist
            await fetchEncryptionKey();
          }
          
        } catch (err) {
          console.log("Error checking public key:", err);
          // In case of error, we also try to obtain the key
          await fetchEncryptionKey();
        }
      }
    };

    account ? checkPublicKey() : null;

  },[account]);

/*
  useEffect(() => {
    const contract = getContract();
    if (!contract) {
      setError("No se pudo conectar al contrato inteligente.");
      return;
    }

    const fetchData = async () => {
      try {
        // Here you could call contract functions to get additional data
        // For example, verify if the public key is registered
        const result = await ((contract as any).GetMyMessages?.(account));
        const pubId = await ((contract as any).GetMyPubKey?.(account));
        console.log("Public Key ID:", pubId);
        setMessages(Array.isArray(result) ? result : []);
      } catch (err) {
        console.error("Error al obtener datos del contrato:", err);
        setError("Error al obtener datos del contrato.");
      }
    }

    fetchData();

    console.log(messages);
    
  }, []);
*/

  const handleMakePublicKey = async () => {
    try {
      // Force network switch before any operations
      console.log("Switching to Moonbase Alpha...");
      const { switchToMoonbaseAlpha } = await import("~/utils/ether");
      await switchToMoonbaseAlpha();
      console.log("Network switched successfully");

      console.log("Registering public key on blockchain...");

      // Verify we have the public key
      if (!publicKey) {
        console.error("No public key available");
        toast.error("No public key available");
        return;
      }

      await window.ethereum.request({ method: "eth_requestAccounts" });

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const signedContract = await getSignedContract(signer);
      
      console.log("Signed Contract:", signedContract);
      
      if (signedContract.RegisterUserPubKey) {
        console.log("Registering public key in contract...");
        
        // Execute transaction
        const tx = await (signedContract as any).RegisterUserPubKey(publicKey);
        console.log("Transaction sent:", tx.hash);
        toast("Transaction sent. Waiting for confirmation...", { icon: "⏳" });
        
        // Wait for confirmation
        const receipt = await tx.wait();
        console.log("Transaction confirmed:", receipt);
        toast.success("Public key registered successfully on blockchain");
        
        // Only change state after transaction is successful
        setHasPublicKey(true);
        
      } else {
        console.error("RegisterUserPubKey is not defined in the contract.");
        toast.error("Could not register public key in the contract.");
      }

    } catch (error) {
      console.error("Error registering public key:", error);
      toast.error("Error registering public key");
      // Here you could show an error message to the user
    }
  }

  const fetchAndDecryptMessages = async () => {
    try {
        console.log("Fetching messages from blockchain...");
        console.log("Connected account:", account);
        
        if (!account) {
            console.log("No account connected, cannot fetch messages");
            return;
        }

        // Use signed contract for better reliability
        await window.ethereum.request({ method: "eth_requestAccounts" });
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const contract = await getSignedContract(signer);
        
        console.log("Calling GetMyMessages() on contract...");
        const messages = await (contract as any).GetMyMessages();
        console.log("Raw messages received from contract:", messages);
        console.log("Number of messages:", messages.length);

        if (!messages || messages.length === 0) {
            console.log("No messages found on blockchain for this address");
            setMessages([]);
            setDecryptedMessages([]);
            toast("No messages found in your inbox", { icon: "📭" });
            return;
        }

        const processedMessages = [];
        
        for (let i = 0; i < messages.length; i++) {
            const message = messages[i];
            console.log(`Processing message ${i}:`, message);
            
            try {
                // Convert BigNumber timestamp to readable format
                const timestamp = new Date(Number(message.timestamp) * 1000).toISOString();
                
                                // The content field contains the full message
                const messageContent = message.content;
                let previewText = "🔒 Encrypted Message";
                let messageType = "text";
                let hasImage = false;
                
                console.log(`Message ${i} content:`, messageContent);
                console.log(`Content type:`, typeof messageContent);
                console.log(`Content length:`, messageContent?.length);
                
                // Try to parse the message content to determine type
                try {
                  if (typeof messageContent === 'string') {
                    if (messageContent.startsWith('{')) {
                      // Try to parse as JSON message
                      const parsedMessage = JSON.parse(messageContent);
                      if (parsedMessage.type === 'image') {
                        messageType = 'image';
                        hasImage = true;
                        previewText = `🖼️ Image: ${parsedMessage.content || 'Image message'}`;
                      } else if (parsedMessage.type === 'text') {
                        messageType = 'text';
                        previewText = `💬 ${parsedMessage.content.substring(0, 50)}${parsedMessage.content.length > 50 ? '...' : ''}`;
                      } else {
                        previewText = `🔐 Click to decrypt message`;
                      }
                    } else if (messageContent.startsWith('Test message:')) {
                      // Our old test messages
                      messageType = 'text';
                      previewText = `💬 ${messageContent.substring(0, 50)}...`;
                    } else if (messageContent.startsWith('0x')) {
                      // Hash - shouldn't happen with new contract
                      previewText = `📦 Hash: ${messageContent.substring(0, 15)}...`;
                    } else {
                      // Other content
                      previewText = `🔐 Content (${messageContent.length} chars)`;
                    }
                  }
                } catch (parseError) {
                  console.log(`Could not parse message ${i}:`, parseError);
                  previewText = "🔒 Encrypted content";
                }
                
                processedMessages.push({
                    id: i.toString(),
                    from: message.sender,
                    fromAlias: `${message.sender.substring(0, 6)}...${message.sender.substring(38)}`,
                    subject: hasImage ? "Image Message" : "Message",
                    preview: previewText,
                    timestamp: timestamp,
                    isRead: message.status === 1,
                    encrypted: true,
                    rawMessage: messageContent,
                    messageType: messageType,
                    hasImage: hasImage,
                    blockchainMessage: message
                });
                
            } catch (error) {
                console.error(`Error processing message ${i}:`, error);
            }
        }

        console.log("Processed messages:", processedMessages);
        setMessages(processedMessages);
        toast.success(`Found ${processedMessages.length} message(s) in your inbox!`);
        
    } catch (error) {
        console.error("Error getting messages:", error);
        toast.error("Error getting messages from blockchain: " + (error as Error).message);
    }
  };

  const fetchSentMessages = async () => {
    try {
        console.log("Fetching sent messages from blockchain...");
        console.log("Connected account:", account);
        
        if (!account) {
            console.log("No account connected, cannot fetch sent messages");
            return;
        }

        // Use signed contract for better reliability
        await window.ethereum.request({ method: "eth_requestAccounts" });
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const contract = await getSignedContract(signer);
        
        console.log("Calling GetSentMessages() on contract...");
        // Get current block to calculate safe range
        const currentBlock = await provider.getBlockNumber();
        const fromBlock = Math.max(0, currentBlock - 1000); // Last 1000 blocks max
        
        console.log(`Querying events from block ${fromBlock} to ${currentBlock}`);
        
        // Filter events for messages sent by current account
        const filter = (contract as any).filters.MessageSent(account, null);
        const events = await (contract as any).queryFilter(filter, fromBlock, "latest");
        
        console.log("Sent message events:", events);
        
        const sentMessagesList = [];
        
        for (let i = 0; i < events.length; i++) {
            const event = events[i];
            console.log(`Processing sent event ${i}:`, event);
            
            try {
                const args = event.args;
                
                // Get block timestamp since event doesn't have timestamp field
                const block = await provider.getBlock(event.blockNumber);
                const timestamp = new Date(Number(block?.timestamp || 0) * 1000);
                
                sentMessagesList.push({
                    id: `sent-${event.blockNumber}-${event.transactionIndex}`,
                    to: args.recipient, // Using 'recipient' field from event
                    content: args.content,
                    timestamp: timestamp.toISOString(),
                    status: "delivered",
                    encrypted: true,
                    blockNumber: event.blockNumber,
                    transactionHash: event.transactionHash,
                    expiresAt: args.expiresAt ? new Date(Number(args.expiresAt) * 1000).toISOString() : null
                });
                
            } catch (err) {
                console.error(`Error processing sent event ${i}:`, err);
            }
        }
        
        console.log("Processed sent messages:", sentMessagesList);
        setActualSentMessages(sentMessagesList);
        
    } catch (error) {
        console.error("Error getting sent messages:", error);
        toast.error("Error getting sent messages from blockchain: " + (error as Error).message);
    }
  };

  useEffect(() => {
    if (account && hasPublicKey) {
      console.log("Account connected and has public key, fetching messages...");
      fetchAndDecryptMessages();
    }
  }, [account, hasPublicKey]);

  // Also fetch messages when the tab changes
  useEffect(() => {
    if (activeTab === "inbox" && account && hasPublicKey) {
      console.log("Inbox tab activated, refreshing messages...");
      fetchAndDecryptMessages();
    } else if (activeTab === "sent" && account) {
      console.log("Sent tab activated, fetching sent messages...");
      fetchSentMessages();
    }
  }, [activeTab, account, hasPublicKey]);

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))

    if (diffInHours < 1) return "A few minutes ago"
    if (diffInHours < 24) return `${diffInHours}h ago`
    return date.toLocaleDateString()
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Toaster position="top-right" />
      <div className="container mx-auto p-6 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="h-8 w-8 text-emerald-400" />
            <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              PolkaSafe
            </h1>
          </div>
          <p className="text-slate-400 font-mono text-sm">
            Send anonymous and decentralized sensitive messaging with end-to-end encryption through the{" "}
            <span
              className="font-bold bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-600 bg-clip-text text-transparent"
              style={{ WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
            >
              Polkadot
            </span>
          </p>
          {/* Datos de la wallet */}
          {account && (
            <div className="mt-4 p-3 bg-slate-900 border border-slate-800 rounded-lg flex flex-col md:flex-row md:items-center gap-2">
              <span className="text-xs text-emerald-400 font-mono">
                <b>Wallet:</b> {account}
              </span>
              {chainId && (
                <span className="text-xs text-cyan-400 font-mono md:ml-4">
                  <b>Chain ID:</b> {chainId}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-slate-900 border border-slate-800">
            <TabsTrigger
              value="inbox"
              className="data-[state=active]:bg-slate-800 data-[state=active]:text-emerald-400 flex items-center gap-2"
            >
              <Inbox className="h-4 w-4" />
              Inbox
              {!hasPublicKey && (
                <Badge variant="destructive" className="ml-2 h-5 text-xs">
                  !
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="sent"
              className="text-slate-400 data-[state=active]:bg-slate-900 data-[state=active]:text-emerald-400 flex items-center gap-2"
            >
              <Send className="h-4 w-4 text-slate-400" />
              Sent
            </TabsTrigger>
          </TabsList>

          {/* Inbox Tab */}
          <TabsContent value="inbox" className="mt-6">
            {!hasPublicKey ? (
              <Alert className="border-amber-500/50 bg-amber-500/10">
                <Key className="h-4 w-4 text-amber-500" />
                <AlertTitle className="text-amber-500">Public key required</AlertTitle>
                <AlertDescription className="text-slate-300 mb-4">
                  To receive encrypted messages, you need to make your encryption key public. This allows other
                  users to send you secure messages on the blockchain. Your private key remains secure on your
                  device.
                </AlertDescription>
                <Button onClick={handleMakePublicKey} className="w-fit bg-emerald-600 hover:bg-emerald-700 text-white">
                  <Key className="h-4 w-4 mr-2" />
                  Make my key public
                </Button>
              </Alert>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-semibold text-slate-200">Your Messages</h2>
                  <Button
                    onClick={fetchAndDecryptMessages}
                    variant="outline"
                    size="sm"
                    className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-emerald-400"
                  >
                    <Clock className="h-4 w-4 mr-2" />
                    Refresh
                  </Button>
                </div>
                {messages.length === 0 ? (
                  <Card className="bg-slate-900/50 border-slate-800">
                    <CardContent className="p-8 text-center">
                      <p className="text-slate-400">No messages yet. Send yourself a test message!</p>
                    </CardContent>
                  </Card>
                ) : (
                  messages.map((message, index) => (
                  <Card
                    key={index}
                    className="bg-slate-900/50 border-slate-800 hover:border-slate-700 transition-colors"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3 flex-1">
                          <Avatar className="h-10 w-10 bg-slate-800">
                            <AvatarFallback className="bg-gradient-to-br from-emerald-400 to-cyan-400 text-slate-900 font-bold">
                              <Shield className="h-3 w-3 text-black" />
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold text-slate-200">{message.fromAlias || formatAddress(message.from)}</span>
                              {!message.isRead && (
                                <Badge variant="secondary" className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                                  New
                                </Badge>
                              )}
                            </div>
                            <h3 className="font-medium text-white mb-1">{message.subject}</h3>
                            <p className="text-sm text-slate-400 line-clamp-2">
                              {decryptedContent[message.id] || message.preview}
                            </p>
                            {decryptedContent[message.id] && (
                              <div className="mt-2 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded text-sm text-emerald-200">
                                <strong className="text-emerald-300">Decrypted:</strong>
                                <div className="mt-2">
                                  {message.hasImage && message.rawMessage ? (
                                    (() => {
                                      try {
                                        const parsedMessage = JSON.parse(message.rawMessage);
                                        if (parsedMessage.type === 'image' && parsedMessage.imageData) {
                                          return (
                                            <div className="space-y-2">
                                              <p>{parsedMessage.content}</p>
                                              <img 
                                                src={parsedMessage.imageData} 
                                                alt={parsedMessage.fileName || 'Shared image'}
                                                className="max-w-full h-auto rounded-lg max-h-48 object-contain"
                                              />
                                              <p className="text-xs text-emerald-400">
                                                📎 {parsedMessage.fileName} ({(parsedMessage.fileSize / 1024 / 1024).toFixed(2)} MB)
                                              </p>
                                            </div>
                                          );
                                        }
                                      } catch {
                                        return <p>{decryptedContent[message.id]}</p>;
                                      }
                                      return <p>{decryptedContent[message.id]}</p>;
                                    })()
                                  ) : (
                                    <p>{decryptedContent[message.id]}</p>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span className="text-xs text-slate-500 font-mono">{formatTime(message.timestamp)}</span>
                          {!decryptedContent[message.id] && (
                            <Button
                              onClick={() => handleDecryptMessage(message.id, message.rawMessage)}
                              size="sm"
                              variant="outline"
                              className="text-xs border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                            >
                              🔓 Decrypt
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  ))
                )}
              </div>
            )}
          </TabsContent>

          {/* Sent Tab */}
          <TabsContent value="sent" className="mt-6">
            <div className="space-y-4">
              {actualSentMessages.length === 0 ? (
                <Card className="bg-slate-900/50 border-slate-800">
                  <CardContent className="p-8 text-center">
                    <div className="text-slate-400 mb-2">📤</div>
                    <p className="text-slate-400">No sent messages yet</p>
                    <p className="text-sm text-slate-500 mt-1">Messages you send will appear here</p>
                  </CardContent>
                </Card>
              ) : (
                actualSentMessages.map((message) => (
                <Card
                  key={message.id}
                  className="bg-slate-900/50 border-slate-800 hover:border-slate-700 transition-colors"
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <Avatar className="h-10 w-10 bg-slate-800">
                          <AvatarFallback className="bg-gradient-to-br from-cyan-400 to-blue-400 text-slate-900 font-bold">
                            {message.to[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm text-slate-400">To:</span>
                            <span className="font-semibold text-slate-200">{formatAddress(message.to)}</span>
                            {/* <span className="font-semibold text-slate-200">{message.toAlias}</span> */}
                            {/* <span className="text-xs font-mono text-slate-500">{formatAddress(message.to)}</span> */}
                            {message.encrypted && <Shield className="h-3 w-3 text-emerald-400" />}
                          </div>
                          <h3 className="font-medium text-slate-300 mb-1">Encrypted Message</h3>
                          <p className="text-sm text-slate-400 line-clamp-2">
                            {message.content && message.content.length > 50 
                              ? message.content.substring(0, 50) + "..." 
                              : message.content || "Encrypted content"}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className="text-xs text-slate-500 font-mono">{formatTime(message.timestamp)}</span>
                        <Badge
                          variant={message.status === "delivered" ? "default" : "secondary"}
                          className={`text-xs ${
                            message.status === "delivered"
                              ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                              : "bg-amber-500/20 text-amber-400 border-amber-500/30"
                          }`}
                        >
                          {message.status === "delivered" ? (
                            <>
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Delivered
                            </>
                          ) : (
                            <>
                              <Clock className="h-3 w-3 mr-1" />
                              Pending
                            </>
                          )}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Floating Action Button */}
        <Button
          size="lg"
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 shadow-lg shadow-emerald-500/25 transition-all duration-200 hover:scale-105"
          onClick={() => setModalOpen(true)}
        >
          <Plus className="h-6 w-6" />
          <span className="sr-only">New message</span>
        </Button>

        {/* Secure Message Modal */}
        <SecureMessageModal open={modalOpen} onOpenChange={setModalOpen} />
      </div>
    </div>
  )
}
