import validator from 'validator';

export const validators = {
  // Required field validation
  required: (value, fieldName = 'Ce champ') => {
    if (!value || value.toString().trim() === '') {
      return `${fieldName} est obligatoire`;
    }
    return null;
  },

  // Email validation
  email: (value) => {
    if (!value) return null;
    if (!validator.isEmail(value)) {
      return 'Format d\'email invalide';
    }
    return null;
  },

  // RIB validation (basic format check)
  rib: (value) => {
    if (!value) return null;
    const ribPattern = /^[A-Z0-9]{20,34}$/;
    if (!ribPattern.test(value.replace(/\s/g, ''))) {
      return 'Format RIB invalide';
    }
    return null;
  },

  // Amount validation (positive number)
  amount: (value) => {
    if (!value) return null;
    const numValue = parseFloat(value);
    if (isNaN(numValue) || numValue <= 0) {
      return 'Le montant doit être un nombre positif';
    }
    return null;
  },

  // Password validation
  password: (value, minLength = 6) => {
    if (!value) return null;
    if (value.length < minLength) {
      return `Le mot de passe doit contenir au moins ${minLength} caractères`;
    }
    return null;
  },

  // Password confirmation validation
  passwordConfirmation: (password, confirmation) => {
    if (!confirmation) return 'Veuillez confirmer le mot de passe';
    if (password !== confirmation) {
      return 'Les mots de passe ne correspondent pas';
    }
    return null;
  },

  // Identity reference validation (alphanumeric)
  identityRef: (value) => {
    if (!value) return null;
    const pattern = /^[A-Z0-9]+$/;
    if (!pattern.test(value)) {
      return 'Le numéro d\'identité ne peut contenir que des lettres majuscules et des chiffres';
    }
    return null;
  },

  // Date validation
  date: (value) => {
    if (!value) return null;
    const date = new Date(value);
    if (isNaN(date.getTime())) {
      return 'Format de date invalide';
    }
    return null;
  },

  // Phone validation (basic)
  phone: (value) => {
    if (!value) return null;
    const phonePattern = /^[+]?[0-9\s()]{8,15}$/;
    if (!phonePattern.test(value)) {
      return 'Format de téléphone invalide';
    }
    return null;
  }
};

// Form validation helper
export const validateForm = (formData, rules) => {
  const errors = {};

  Object.keys(rules).forEach(field => {
    const value = formData[field];
    const fieldRules = rules[field];

    for (const rule of fieldRules) {
      let error = null;

      if (typeof rule === 'function') {
        error = rule(value);
      } else if (typeof rule === 'object') {
        const { validator: validatorFn, message } = rule;
        error = validatorFn(value);
        if (error && message) {
          error = message;
        }
      }

      if (error) {
        errors[field] = error;
        break; // Stop at first error for this field
      }
    }
  });

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};
