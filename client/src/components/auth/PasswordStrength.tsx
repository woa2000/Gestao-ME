import { Check, X } from "lucide-react";
import { useMemo } from "react";

interface PasswordStrengthProps {
  password: string;
}

interface PasswordRequirement {
  label: string;
  met: boolean;
}

export function PasswordStrength({ password }: PasswordStrengthProps) {
  const requirements = useMemo((): PasswordRequirement[] => {
    return [
      { label: "Mínimo 8 caracteres", met: password.length >= 8 },
      { label: "Letra maiúscula", met: /[A-Z]/.test(password) },
      { label: "Letra minúscula", met: /[a-z]/.test(password) },
      { label: "Número", met: /\d/.test(password) },
      { label: "Caractere especial", met: /[!@#$%^&*(),.?":{}|<>]/.test(password) },
    ];
  }, [password]);

  const strength = useMemo(() => {
    const metCount = requirements.filter((r) => r.met).length;
    const percentage = (metCount / requirements.length) * 100;
    
    if (percentage === 0) return { label: "", color: "bg-gray-200", percentage: 0 };
    if (percentage <= 40) return { label: "Fraca", color: "bg-red-500", percentage };
    if (percentage <= 80) return { label: "Média", color: "bg-yellow-500", percentage };
    return { label: "Forte", color: "bg-green-500", percentage };
  }, [requirements]);

  if (!password) return null;

  return (
    <div className="space-y-3">
      {/* Progress Bar */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Força da senha</span>
          {strength.label && (
            <span className={`font-medium ${
              strength.label === "Fraca" ? "text-red-600" :
              strength.label === "Média" ? "text-yellow-600" :
              "text-green-600"
            }`}>
              {strength.label}
            </span>
          )}
        </div>
        <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${strength.color}`}
            style={{ width: `${strength.percentage}%` }}
          />
        </div>
      </div>

      {/* Requirements Checklist */}
      <div className="space-y-1.5">
        {requirements.map((req, index) => (
          <div key={index} className="flex items-center gap-2 text-xs">
            {req.met ? (
              <Check className="h-3.5 w-3.5 text-green-600" />
            ) : (
              <X className="h-3.5 w-3.5 text-gray-400" />
            )}
            <span className={req.met ? "text-foreground" : "text-muted-foreground"}>
              {req.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
