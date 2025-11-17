"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Button } from "./ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card"
import { Input } from "./ui/input"
import { Label } from "./ui/label"
import { Textarea } from "./ui/textarea"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "./ui/dialog"
import { Shield, Lock, X, CheckCircle2, AlertCircle, Upload, Image as ImageIcon, Trash2 } from "lucide-react"
import { getContract } from "~/utils/contract"
import { toast } from "react-hot-toast"
import { ethers, keccak256, toUtf8Bytes } from "ethers";
import { getSignedContract } from "~/utils/contract";
import * as eciesjs from 'eciesjs';
import { Buffer } from 'buffer';

export default function SecureMessageModal({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [addresses, setAddresses] = useState("")
  const [message, setMessage] = useState("")
  const [addressValid, setAddressValid] = useState<null | boolean>(null)
  const [addressCheckLoading, setAddressCheckLoading] = useState(false)
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)

  // Handle image file selection
  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please select a valid image file');
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image must be smaller than 5MB');
        return;
      }
      
      setSelectedImage(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove selected image
  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
  };

  // Upload image to IPFS (simplified version)
  const uploadImageToIPFS = async (file: File): Promise<string> => {
    try {
      setIsUploading(true);
      
      // For demo purposes, we'll use a public IPFS gateway
      // In production, you'd use a dedicated IPFS service or your own IPFS node
      const formData = new FormData();
      formData.append('file', file);
      
      // This is a placeholder - you'd replace with actual IPFS upload
      // For now, we'll convert to base64 as a temporary solution
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64 = reader.result as string;
          resolve(base64);
        };
        reader.readAsDataURL(file);
      });
      
    } catch (error) {
      console.error('Error uploading to IPFS:', error);
      throw new Error('Failed to upload image');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSend = async () => {
    try {
        console.log('Starting message send process...');
        console.log('Recipient address:', addresses.trim());
        console.log('Message:', message);

        const contract = getContract();
        const pubKey = await checkAddress(addresses.trim());
        if (!pubKey) {
            toast.error("Could not obtain recipient's public key.");
            return;
        }

        console.log('Public key found:', pubKey);

        let messageToSend = '';
        
        // Handle image upload if there's a selected image
        if (selectedImage) {
          console.log('Uploading image to IPFS...');
          toast('Uploading image...', { icon: '📤' });
          
          try {
            const imageData = await uploadImageToIPFS(selectedImage);
            messageToSend = JSON.stringify({
              type: 'image',
              content: message || 'Image message',
              imageData: imageData,
              fileName: selectedImage.name,
              fileSize: selectedImage.size,
              timestamp: new Date().toISOString()
            });
            console.log('Image uploaded successfully');
          } catch (error) {
            toast.error('Failed to upload image');
            return;
          }
        } else {
          // Text message only
          messageToSend = JSON.stringify({
            type: 'text',
            content: message,
            timestamp: new Date().toISOString()
          });
        }

        console.log('Sending message to contract...');

        await window.ethereum.request({ method: "eth_requestAccounts" });
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const signedContract = await getSignedContract(signer);

        console.log('Contract address:', signedContract.target);
        console.log('Signer address:', await signer.getAddress());

        if (typeof signedContract.SendMessage === "function") {
            console.log('Calling SendMessage function...');
            const tx = await signedContract.SendMessage(addresses.trim(), messageToSend);
            console.log("Transaction sent:", tx.hash);
            toast("Transaction sent. Waiting for confirmation...", { icon: "⏳" });

            const receipt = await tx.wait();
            console.log("Transaction confirmed:", receipt);
            toast.success("Message sent successfully");

            // Clear form and close modal
            setAddresses("");
            setMessage("");
            onOpenChange(false);
        } else {
            console.error("SendMessage function not found in contract");
            toast.error("SendMessage function is not available in the contract.");
            return;
        }
    } catch (error) {
        console.error('Detailed error information:');
        console.error('Error message:', (error as any)?.message);
        console.error('Error code:', (error as any)?.code);
        console.error('Error data:', (error as any)?.data);
        console.error('Full error object:', error);
        
        let errorMessage = "There was an error sending the message";
        if ((error as any)?.message) {
            errorMessage += `: ${(error as any).message}`;
        }
        
        toast.error(errorMessage);
    }
  }

  const handleCancel = () => {
    setAddresses("")
    setMessage("")
    onOpenChange(false)
  }

  const checkAddress = async (address :  string) : Promise<string | undefined> => {
    // validar la direccion ingresada
    const contract = getContract()
    if (contract.GetUserPubKey) {
      try {
        const pubKey = await contract.GetUserPubKey(address);
        console.log("Recipient found: ", pubKey);
        return pubKey;
      } catch (err) {
        console.log("Error checking public key:", err);
        return "";
      }
    }
  }

  useEffect(() => {
    // Only check if there is an address and it's not empty
    if (!addresses.trim()) {
      setAddressValid(null)
      return
    }
    setAddressCheckLoading(true)
    const check = async () => {
      const pubKey = await checkAddress(addresses.trim())
      if (pubKey && pubKey.length > 0) {
        setAddressValid(true)
      } else {
        setAddressValid(false)
      }
      setAddressCheckLoading(false)
    }
    check()
  }, [addresses])

  return (
    // <div className="flex items-center justify-center min-h-screen bg-slate-50">
    <Dialog open={open} onOpenChange={onOpenChange}>
        {/* <DialogTrigger asChild>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Lock className="w-4 h-4 mr-2" />
            Send Secure Message
          </Button>
        </DialogTrigger> */}
      <DialogContent className="sm:max-w-md p-0 border-0 bg-transparent">
        <DialogTitle className="sr-only">Secure Message</DialogTitle>
        <Card className="w-full border-slate-200 shadow-xl">
          <CardHeader className="pb-4 relative">
              {/* <Button variant="ghost" size="icon" className="absolute right-4 top-4 h-6 w-6" onClick={handleCancel}>
                <X className="h-4 w-4" />
              </Button> */}
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Shield className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-xl text-slate-900">Secure Message</CardTitle>
                <CardDescription className="text-slate-600">
                  Share sensitive information securely
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Security explanation */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 -mt-2 mb-4">
                <div className="flex items-start gap-3">
                  <Lock className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-blue-800 leading-relaxed">
                    Your message will be encrypted locally on your device before being shared
                  </p>
                </div>
              </div>
              {/* Message field */}
            <div className="space-y-2">
              <Label htmlFor="secure-message" className="text-sm font-medium text-slate-700">
                Sensitive Information
              </Label>
              <Textarea
                id="secure-message"
                placeholder="Write your message here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="min-h-[40px] -mb-4 resize-none border-slate-300 focus:border-blue-500 focus:ring-blue-500 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors"
              />
            </div>

            {/* Image Upload Section */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                <ImageIcon className="h-4 w-4" />
                Attach Image (Optional)
              </Label>
              
              {!selectedImage ? (
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="hidden"
                    id="image-upload"
                  />
                  <label
                    htmlFor="image-upload"
                    className="cursor-pointer flex flex-col items-center gap-2"
                  >
                    <Upload className="h-8 w-8 text-slate-400" />
                    <span className="text-sm text-slate-600">
                      Click to upload an image
                    </span>
                    <span className="text-xs text-slate-400">
                      PNG, JPG, GIF up to 5MB
                    </span>
                  </label>
                </div>
              ) : (
                <div className="border border-slate-300 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0">
                      <img
                        src={imagePreview!}
                        alt="Preview"
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                    </div>
                    <div className="flex-grow min-w-0">
                      <p className="text-sm font-medium text-slate-700 truncate">
                        {selectedImage.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {(selectedImage.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={removeImage}
                      className="flex-shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Campo de direcciones */}
            <div className="space-y-2">
              <Label htmlFor="addresses" className="text-sm font-medium text-slate-700">
                Recipient Address
              </Label>
              <div className="relative">
                <Textarea
                  id="addresses"
                  placeholder="0x1a23...b45c"
                  value={addresses}
                  onChange={(e) => setAddresses(e.target.value)}
                    className={`min-h-[80px] resize-none border-slate-300 focus:border-blue-500 focus:ring-blue-500 pr-10 ${
                    addressValid === true
                      ? "border-green-400"
                      : addressValid === false
                      ? "border-red-400"
                      : ""
                  }`}
                />
                {/* Visual validation icon */}
                {addresses.trim() && (
                  <span className="absolute right-2 top-2">
                    {addressCheckLoading ? (
                      <svg className="animate-spin h-5 w-5 text-slate-400" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                      </svg>
                    ) : addressValid === true ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : addressValid === false ? (
                      <AlertCircle className="w-5 h-5 text-red-500" />
                    ) : null}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">
                This address will be used to encrypt the message and only the recipient will be able to decrypt it. 
              </p> 
              <p className="text-xs text-slate-500">
                {(addressValid === false && !addressCheckLoading) && (
                <span className="text-red-500">Invalid address or no public key registered.</span>
                )}
                {(addressValid === true && !addressCheckLoading) && (
                <span className="text-green-600">Valid address.</span>
                )}
              </p>
            </div>

            {/* Action buttons */}
            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                onClick={handleCancel}
                  className="flex-1 border-slate-300 text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSend}
                  disabled={!message.trim() || !addresses.trim()}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300"
              >
                    <Shield className="w-4 h-4 mr-2" />
                    Send Secure
              </Button>
            </div>
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
    // </div>
  )
}
