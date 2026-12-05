import { createContext, useContext, useState } from "react";
import { initialBeneficiaries } from "../data/beneficiaries";

const BeneficiaryContext = createContext(null);

function cleanBeneficiary(values) {
  return {
    accountNumber: values.accountNumber.trim(),
    bankName: values.bankName.trim(),
    ifsc: values.ifsc.trim().toUpperCase(),
    transferLimit: values.transferLimit.trim(),
  };
}

export function BeneficiaryProvider({ children }) {
  const [beneficiaries, setBeneficiaries] = useState(initialBeneficiaries);

  function addBeneficiary(values) {
    const next = {
      id: String(Date.now()),
      ...cleanBeneficiary(values),
    };
    setBeneficiaries((current) => [next, ...current]);
  }

  function updateBeneficiary(id, values) {
    setBeneficiaries((current) =>
      current.map((item) =>
        item.id === id ? { ...item, ...cleanBeneficiary(values) } : item,
      ),
    );
  }

  return (
    <BeneficiaryContext.Provider
      value={{ beneficiaries, addBeneficiary, updateBeneficiary }}
    >
      {children}
    </BeneficiaryContext.Provider>
  );
}

export function useBeneficiaries() {
  const context = useContext(BeneficiaryContext);
  if (!context) {
    throw new Error("useBeneficiaries must be used inside BeneficiaryProvider");
  }
  return context;
}
