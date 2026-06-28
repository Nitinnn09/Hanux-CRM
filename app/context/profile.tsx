import React, { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "./auth";

type Profile = {
  name: string;
  role: string;
  email: string;
  avatarUrl?: string;
};

type ProfileContextValue = {
  profile: Profile;
  isReady: boolean;
  setProfile: (profile: Profile) => void;
};

const defaultProfile: Profile = {
  name: "Nitin Kumar",
  role: "Manager",
  email: "nitin@hanux.com",
  avatarUrl: "",
};

const PROFILE_STORAGE_KEY_PREFIX = "hanux_crm_profile";

function getProfileStorageKey(email: string) {
  return `${PROFILE_STORAGE_KEY_PREFIX}_${email.trim().toLowerCase()}`;
}

const ProfileContext = createContext<ProfileContextValue | undefined>(undefined);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const { isReady: isAuthReady, session } = useAuth();
  const [isReady, setIsReady] = useState(false);
  const [profile, setProfileState] = useState<Profile>(defaultProfile);

  useEffect(() => {
    async function loadProfile() {
      if (!isAuthReady) {
        return;
      }

      if (!session?.isAuthenticated) {
        setProfileState(defaultProfile);
        setIsReady(true);
        return;
      }

      const storageKey = getProfileStorageKey(session.email || defaultProfile.email);

      try {
        const storedProfile = await AsyncStorage.getItem(storageKey);
        if (storedProfile) {
          setProfileState({ ...defaultProfile, ...JSON.parse(storedProfile) } as Profile);
        } else {
          setProfileState(defaultProfile);
        }
      } catch {
        await AsyncStorage.removeItem(storageKey);
        setProfileState(defaultProfile);
      } finally {
        setIsReady(true);
      }
    }

    loadProfile();
  }, [isAuthReady, session?.email, session?.isAuthenticated]);

  const value = useMemo<ProfileContextValue>(
    () => ({
      isReady,
      profile,
      setProfile: (nextProfile) => {
        setProfileState(nextProfile);

        if (!session?.isAuthenticated) {
          return;
        }

        const storageKey = getProfileStorageKey(session.email || defaultProfile.email);
        void AsyncStorage.setItem(storageKey, JSON.stringify(nextProfile));
      },
    }),
    [isReady, profile, session?.email, session?.isAuthenticated]
  );

  return (
    <ProfileContext.Provider value={value}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error("useProfile must be used within a ProfileProvider");
  }
  return context;
}
