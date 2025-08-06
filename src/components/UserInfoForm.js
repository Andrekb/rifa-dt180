import React, { useState } from 'react';
import './UserInfoForm.css';

const UserInfoForm = ({ onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    city: '',
    phone: ''
  });

  const [errors, setErrors] = useState({});

  // Format phone number as user types
  const formatPhoneNumber = (value) => {
    // Remove all non-digit characters
    const phoneNumber = value.replace(/\D/g, '');
    
    // Format as (XX) XXXXX-XXXX
    if (phoneNumber.length >= 11) {
      return `(${phoneNumber.slice(0, 2)}) ${phoneNumber.slice(2, 7)}-${phoneNumber.slice(7, 11)}`;
    } else if (phoneNumber.length >= 7) {
      return `(${phoneNumber.slice(0, 2)}) ${phoneNumber.slice(2, 7)}-${phoneNumber.slice(7)}`;
    } else if (phoneNumber.length >= 2) {
      return `(${phoneNumber.slice(0, 2)}) ${phoneNumber.slice(2)}`;
    } else if (phoneNumber.length > 0) {
      return `(${phoneNumber}`;
    }
    
    return '';
  };

  // Validate phone number format
  const validatePhoneNumber = (phone) => {
    // Remove formatting to check digits only
    const digitsOnly = phone.replace(/\D/g, '');
    // Check if it's a valid Brazilian phone number (10 or 11 digits)
    return digitsOnly.length === 10 || digitsOnly.length === 11;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'phone') {
      // Format phone number as user types
      const formattedPhone = formatPhoneNumber(value);
      setFormData(prev => ({
        ...prev,
        [name]: formattedPhone
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }
    
    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    }
    
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!validatePhoneNumber(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      // Remove formatting before submitting
      const cleanPhone = formData.phone.replace(/\D/g, '');
      onSubmit({
        ...formData,
        phone: cleanPhone
      });
    }
  };

  return (
    <div className="user-info-form">
      <div className="user-info-form__header">
        <h2>User Information</h2>
        <p>Please provide your details to complete the raffle registration</p>
      </div>
      
      <form onSubmit={handleSubmit} className="user-info-form__form">
        <div className="form-group">
          <label htmlFor="fullName" className="form-label">
            Full Name
          </label>
          <input
            type="text"
            id="fullName"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            className={`form-input ${errors.fullName ? 'form-input--error' : ''}`}
            placeholder="Enter your full name"
          />
          {errors.fullName && (
            <span className="form-error">{errors.fullName}</span>
          )}
        </div>
        
        <div className="form-group">
          <label htmlFor="city" className="form-label">
            City
          </label>
          <input
            type="text"
            id="city"
            name="city"
            value={formData.city}
            onChange={handleChange}
            className={`form-input ${errors.city ? 'form-input--error' : ''}`}
            placeholder="Enter your city"
          />
          {errors.city && (
            <span className="form-error">{errors.city}</span>
          )}
        </div>
        
        <div className="form-group">
          <label htmlFor="phone" className="form-label">
            Phone/WhatsApp
          </label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className={`form-input ${errors.phone ? 'form-input--error' : ''}`}
            placeholder="(00) 00000-0000"
            maxLength="15"
          />
          {errors.phone && (
            <span className="form-error">{errors.phone}</span>
          )}
        </div>
        
        <div className="form-actions">
          <button 
            type="button" 
            className="form-button form-button--secondary"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button 
            type="submit" 
            className="form-button form-button--primary"
          >
            Confirm Registration
          </button>
        </div>
      </form>
    </div>
  );
};

export default UserInfoForm;