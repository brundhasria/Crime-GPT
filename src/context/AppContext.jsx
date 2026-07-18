import { createContext, useContext, useState } from 'react';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [currentReport, setCurrentReport] = useState(null);
  const [formData, setFormData] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  return (
    <AppContext.Provider value={{
      currentReport, setCurrentReport,
      formData, setFormData,
      isGenerating, setIsGenerating,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
