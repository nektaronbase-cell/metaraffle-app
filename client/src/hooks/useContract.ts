import { useMemo } from 'react';
import { Contract } from 'ethers';
import { useWallet } from './useWallet';
import contractData from '../contracts/RafflePlatform.json';

export function useContract() {
  const { signer, isConnected } = useWallet();

  const contract = useMemo(() => {
    if (!signer || !isConnected) return null;
    
    return new Contract(
      contractData.address,
      contractData.abi,
      signer
    );
  }, [signer, isConnected]);

  return {
    contract,
    contractAddress: contractData.address,
    isReady: !!contract,
  };
}
