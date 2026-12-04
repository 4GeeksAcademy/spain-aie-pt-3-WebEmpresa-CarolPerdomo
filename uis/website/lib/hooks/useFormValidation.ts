'use client';

import { useState, useCallback } from 'react';

export type ValidationRule = {
  validate: (value: string) => boolean;
  message: string;
};

export type FormErrors = Record<string, string>;

type ValidationRules = Record<string, ValidationRule[]>;

export function useFormValidation(
  initialValues: Record<string, string>,
  rules: ValidationRules
) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const validate = useCallback(
    (fieldName: string): boolean => {
      const fieldRules = rules[fieldName];
      if (!fieldRules) return true;

      const value = values[fieldName];
      for (const rule of fieldRules) {
        if (!rule.validate(value)) {
          setErrors((prev) => ({ ...prev, [fieldName]: rule.message }));
          return false;
        }
      }
      setErrors((prev) => ({ ...prev, [fieldName]: '' }));
      return true;
    },
    [values, rules]
  );

  const validateAll = useCallback((): boolean => {
    let isValid = true;
    const newErrors: FormErrors = {};

    for (const fieldName of Object.keys(rules)) {
      const fieldRules = rules[fieldName];
      const value = values[fieldName];

      for (const rule of fieldRules) {
        if (!rule.validate(value)) {
          newErrors[fieldName] = rule.message;
          isValid = false;
          break;
        }
      }
    }

    setErrors(newErrors);
    return isValid;
  }, [values, rules]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;
      setValues((prev) => ({ ...prev, [name]: value }));

      if (touched[name]) {
        validate(name);
      }
    },
    [touched, validate]
  );

  const handleBlur = useCallback(
    (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name } = e.target;
      setTouched((prev) => ({ ...prev, [name]: true }));
      validate(name);
    },
    [validate]
  );

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  return {
    values,
    errors,
    touched,
    setValues,
    handleChange,
    handleBlur,
    validate,
    validateAll,
    reset,
  };
}
