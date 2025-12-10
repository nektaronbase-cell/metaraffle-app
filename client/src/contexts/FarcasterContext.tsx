import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { sdk } from '@farcaster/frame-sdk';

interface FarcasterUser {
  fid: number;
  username?: string;
  displayName?: string;
  pfpUrl?: string;
}

interface FarcasterContextType {
  isSDKLoaded: boolean;
  user: FarcasterUser | null;
  isInFrame: boolean;
}

const FarcasterContext = createContext<FarcasterContextType>({
  isSDKLoaded: false,
  user: null,
  isInFrame: false,
});

export function useFarcaster() {
  return useContext(FarcasterContext);
}

interface FarcasterProviderProps {
  children: ReactNode;
}

export function FarcasterProvider({ children }: FarcasterProviderProps) {
  const [isSDKLoaded, setIsSDKLoaded] = useState(false);
  const [user, setUser] = useState<FarcasterUser | null>(null);
  const [isInFrame, setIsInFrame] = useState(false);

  useEffect(() => {
    // Check if we're in a Farcaster frame
    const url = new URL(window.location.href);
    const isMiniApp = 
      url.pathname.startsWith('/frame') || 
      url.searchParams.get('miniApp') === 'true';
    
    setIsInFrame(isMiniApp);

    if (isMiniApp) {
      // Load Farcaster SDK
      sdk.actions.ready().then(() => {
        setIsSDKLoaded(true);

        // Get user context
        sdk.context.then((context) => {
          if (context.user) {
            setUser({
              fid: context.user.fid,
              username: context.user.username,
              displayName: context.user.displayName,
              pfpUrl: context.user.pfpUrl,
            });
          }
        });
      });
    }
  }, []);

  return (
    <FarcasterContext.Provider value={{ isSDKLoaded, user, isInFrame }}>
      {children}
    </FarcasterContext.Provider>
  );
}
