import { useState } from "react";

/**
 * Hook para gerenciar input de valores monetários com máscara BRL
 * Formata automaticamente enquanto o usuário digita
 */
export function useCurrencyInput(initialValue: number = 0) {
  const [displayValue, setDisplayValue] = useState<string>(
    formatCurrency(initialValue)
  );
  const [numericValue, setNumericValue] = useState<number>(initialValue);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    
    // Remove tudo exceto números
    const numbers = inputValue.replace(/\D/g, "");
    
    // Converte para número dividindo por 100 (centavos)
    const value = parseFloat(numbers) / 100 || 0;
    
    setNumericValue(value);
    setDisplayValue(formatCurrency(value));
  };

  const setValue = (value: number) => {
    setNumericValue(value);
    setDisplayValue(formatCurrency(value));
  };

  return {
    displayValue,
    numericValue,
    handleChange,
    setValue,
  };
}

/**
 * Formata número para moeda brasileira
 */
function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}
