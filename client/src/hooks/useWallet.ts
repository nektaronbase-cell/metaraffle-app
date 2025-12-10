import { useState, useEffect, useCallback } from 'react';
import { BrowserProvider, JsonRpcSigner } from 'ethers';
import { toast } from 'sonner';

export type WalletProvider = 'metamask' | 'coinbase' | null;

interface WalletState {
  address: string | null;
  provider: WalletProvider;
  signer: JsonRpcSigner | null;
  isConnected: boolean;
  isConnecting: boolean;
  chainId: number | null;
}

declare global {
  interface Window {
    ethereum?: any;
    coinbaseWalletExtension?: any;
  }
}

const BASE_CHAIN_ID = 8453;
const BASE_CHAIN_HEX = '0x2105';

export function useWallet() {
  const [state, setState] = useState<WalletState>({
    address: null,
    provider: null,
    signer: null,
    isConnected: false,
    isConnecting: false,
    chainId: null,
  });

  const checkIfWalletIsConnected = useCallback(async () => {
    try {
      if (!window.ethereum) return;

      const accounts = await window.ethereum.request({ 
        method: 'eth_accounts' 
      });

      if (accounts && accounts.length > 0) {
        const provider = new BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const address = await signer.getAddress();
        const network = await provider.getNetwork();

        setState({
          address,
          provider: 'metamask',
          signer,
          isConnected: true,
          isConnecting: false,
          chainId: Number(network.chainId),
        });
      }
    } catch (error) {
      console.error('Error checking wallet connection:', error);
    }
  }, []);

  const switchToBaseNetwork = async () => {
    if (!window.ethereum) {
      throw new Error('No wallet detected');
    }

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: BASE_CHAIN_HEX }],
      });
    } catch (switchError: any) {
      // Chain not added yet
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: BASE_CHAIN_HEX,
              chainName: 'Base',
              nativeCurrency: {
                name: 'Ethereum',
                symbol: 'ETH',
                decimals: 18
              },
              rpcUrls: ['https://mainnet.base.org'],
              blockExplorerUrls: ['https://basescan.org']
            }],
          });
        } catch (addError) {
          throw new Error('Failed to add Base network');
        }
      } else {
        throw switchError;
      }
    }
  };

  const connectWallet = useCallback(async (providerType: 'metamask' | 'coinbase') => {
    setState(prev => ({ ...prev, isConnecting: true }));

    try {
      // Check if wallet is installed
      if (!window.ethereum) {
        const message = providerType === 'metamask' 
          ? 'MetaMask is not installed. Please install it from metamask.io'
          : 'Coinbase Wallet is not installed. Please install it from coinbase.com/wallet';
        toast.error(message);
        throw new Error(message);
      }

      // Request account access
      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      });

      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts found. Please unlock your wallet.');
      }

      // Switch to Base network
      await switchToBaseNetwork();

      // Create provider and signer
      const provider = new BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();
      const network = await provider.getNetwork();

      setState({
        address,
        provider: providerType,
        signer,
        isConnected: true,
        isConnecting: false,
        chainId: Number(network.chainId),
      });

      toast.success(`Connected to ${address.slice(0, 6)}...${address.slice(-4)}`);
      
      // Save connection preference
      localStorage.setItem('walletConnected', 'true');
      localStorage.setItem('walletProvider', providerType);

      return address;
    } catch (error: any) {
      console.error('Wallet connection error:', error);
      
      let errorMessage = 'Failed to connect wallet';
      if (error.code === 4001) {
        errorMessage = 'Connection request rejected';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
      
      setState(prev => ({
        ...prev,
        isConnecting: false,
      }));
      
      throw error;
    }
  }, []);

  const disconnectWallet = useCallback(() => {
    setState({
      address: null,
      provider: null,
      signer: null,
      isConnected: false,
      isConnecting: false,
      chainId: null,
    });
    
    localStorage.removeItem('walletConnected');
    localStorage.removeItem('walletProvider');
    
    toast.success('Wallet disconnected');
  }, []);

  // Auto-reconnect on page load
  useEffect(() => {
    const wasConnected = localStorage.getItem('walletConnected');
    if (wasConnected === 'true') {
      checkIfWalletIsConnected();
    }
  }, [checkIfWalletIsConnected]);

  // Listen for account and chain changes
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = async (accounts: string[]) => {
      if (accounts.length === 0) {
        disconnectWallet();
      } else {
        try {
          const provider = new BrowserProvider(window.ethereum);
          const signer = await provider.getSigner();
          const address = await signer.getAddress();
          
          setState(prev => ({ 
            ...prev, 
            address,
            signer,
          }));
          
          toast.info(`Switched to ${address.slice(0, 6)}...${address.slice(-4)}`);
        } catch (error) {
          console.error('Error handling account change:', error);
        }
      }
    };

    const handleChainChanged = async (chainIdHex: string) => {
      const chainId = parseInt(chainIdHex, 16);
      
      setState(prev => ({ ...prev, chainId }));
      
      if (chainId !== BASE_CHAIN_ID) {
        toast.warning('Please switch to Base network', {
          action: {
            label: 'Switch',
            onClick: () => switchToBaseNetwork(),
          },
        });
      }
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      if (window.ethereum.removeListener) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, [disconnectWallet]);

  return {
    ...state,
    connectWallet,
    disconnectWallet,
    switchToBaseNetwork,
    isOnBaseNetwork: state.chainId === BASE_CHAIN_ID,
  };
}
