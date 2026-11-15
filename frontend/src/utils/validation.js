export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
};

export const validatePassword = (password) => {
  return typeof password === 'string' && password.length >= 6;
};

export const validateSyllabusUpload = (file, startDate, targetExamDate) => {
  const errors = {};

  if (!file) {
    errors.file = 'Please select a PDF or image syllabus file.';
  } else {
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      errors.file = 'Supported formats: PDF, PNG, or JPEG.';
    }
    if (file.size > 10 * 1024 * 1024) {
      errors.file = 'File size exceeds 10MB limit.';
    }
  }

  if (startDate && targetExamDate) {
    if (new Date(startDate) > new Date(targetExamDate)) {
      errors.targetExamDate = 'Target exam date must be after the start date.';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};
