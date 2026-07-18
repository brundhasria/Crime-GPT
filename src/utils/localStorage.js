// localStorage utilities for CrimeGPT case management

export const saveCase = (caseData) => {
  const existing = JSON.parse(localStorage.getItem('crimegpt_cases') || '[]');
  existing.unshift({
    id: Date.now(),
    caseRef: caseData.caseRef || `CASE-${Date.now()}`,
    crimeType: caseData.crimeType,
    date: caseData.date,
    district: caseData.district,
    report: caseData.report,
    savedAt: new Date().toISOString(),
  });
  localStorage.setItem('crimegpt_cases', JSON.stringify(existing));
};

export const loadCases = () => {
  return JSON.parse(localStorage.getItem('crimegpt_cases') || '[]');
};

export const deleteCase = (id) => {
  const existing = loadCases();
  const updated = existing.filter((c) => c.id !== id);
  localStorage.setItem('crimegpt_cases', JSON.stringify(updated));
};

export const getCaseById = (id) => {
  return loadCases().find((c) => c.id === Number(id));
};
