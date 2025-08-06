import React, { useState, useEffect } from 'react';
import RaffleNumber from './RaffleNumber';
import UserInfoForm from './UserInfoForm';
import { apiService } from '../services/api';
import './RaffleGrid.css';

const RaffleGrid = () => {
  const [numbers, setNumbers] = useState([]);
  const [selectedNumbers, setSelectedNumbers] = useState([]);
  const [showUserInfoForm, setShowUserInfoForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [session, setSession] = useState(null);

  // Fetch raffle numbers from backend
  useEffect(() => {
    const initializeApp = async () => {
      console.log('Initializing app...');
      try {
        setLoading(true);
        
        // Create a new session
        console.log('Creating session...');
        const sessionResponse = await apiService.createSession();
        console.log('Session response:', sessionResponse);
        if (!sessionResponse.success) {
          throw new Error(sessionResponse.error);
        }
        setSession(sessionResponse.data.session);
        console.log('Session created:', sessionResponse.data.session);
        
        // Fetch all raffle numbers
        console.log('Fetching raffle numbers...');
        const numbersResponse = await apiService.getAllRaffleNumbers();
        console.log('Numbers response:', numbersResponse);
        if (!numbersResponse.success) {
          throw new Error(numbersResponse.error);
        }
        setNumbers(numbersResponse.data);
        console.log('Raffle numbers loaded:', numbersResponse.data.length);
      } catch (err) {
        console.error('Failed to initialize application:', err);
        setError(err.message || 'Failed to initialize application');
      } finally {
        setLoading(false);
        console.log('App initialization complete');
      }
    };

    initializeApp();
  }, []);

  // Refresh numbers periodically to show updates from other users
  useEffect(() => {
    if (!session) return;
    
    const interval = setInterval(async () => {
      try {
        const response = await apiService.getAllRaffleNumbers();
        if (response.success) {
          setNumbers(response.data);
        }
      } catch (err) {
        console.error('Failed to refresh numbers:', err);
      }
    }, 10000); // Refresh every 10 seconds
    
    return () => clearInterval(interval);
  }, [session]);

  const handleNumberSelect = async (number) => {
    console.log('Handling number select:', number);
    // Find the number object
    const numberObj = numbers.find(n => n.number === number);
    console.log('Number object:', numberObj);
    console.log('Session:', session);
    if (!numberObj || !session) {
      console.log('Number object or session not found');
      return;
    }
    
    // If already selected, deselect it
    if (selectedNumbers.includes(number)) {
      console.log('Number already selected, deselecting...');
      // If it was reserved, release it
      if (numberObj.status === 'reserved' && numberObj.reservedBy === session.id) {
        console.log('Releasing reserved number...');
        try {
          const response = await apiService.releaseNumber(number, session.id);
          console.log('Release response:', response);
          if (response.success) {
            // Update the numbers state
            setNumbers(prev => prev.map(n =>
              n.number === number ? { ...n, status: 'available', reservedBy: null, reservedAt: null } : n
            ));
          }
        } catch (err) {
          console.error('Failed to release number:', err);
        }
      }
      
      // Remove from selected numbers
      setSelectedNumbers(prev => prev.filter(n => n !== number));
      console.log('Number deselected, selected numbers:', selectedNumbers.filter(n => n !== number));
      return;
    }
    
    // Only select available numbers
    if (numberObj.status === 'available') {
      console.log('Number is available, reserving...');
      try {
        // Reserve the number
        const response = await apiService.reserveNumber(number, session.id);
        console.log('Reserve response:', response);
        if (response.success) {
          // Update the numbers state
          setNumbers(prev => prev.map(n =>
            n.number === number ? response.data.raffleNumber : n
          ));
          
          // Add to selected numbers
          setSelectedNumbers(prev => [...prev, number]);
          console.log('Number reserved, selected numbers:', [...selectedNumbers, number]);
        } else {
          // Handle reservation error
          console.log('Reservation error:', response.error);
          alert(response.error);
        }
      } catch (err) {
        console.error('Failed to reserve number:', err);
        alert('Failed to reserve number. Please try again.');
      }
    } else if (numberObj.status === 'reserved') {
      console.log('Number is already reserved');
      alert('This number is already reserved by another user.');
    } else if (numberObj.status === 'purchased') {
      console.log('Number is already purchased');
      alert('This number has already been purchased.');
    }
  };

  const handleConfirmSelection = () => {
    if (selectedNumbers.length > 0) {
      setShowUserInfoForm(true);
    }
  };

  const handleFormSubmit = async (userData) => {
    console.log('Handling form submit:', userData);
    console.log('Selected numbers:', selectedNumbers);
    console.log('Session:', session);
    try {
      // Create user
      console.log('Creating user...');
      const userResponse = await apiService.createUser({
        name: userData.fullName,
        email: userData.city, // Using city as email for now since there's no email field in form
        phone: userData.phone
      });
      console.log('User response:', userResponse);
      
      if (!userResponse.success) {
        throw new Error(userResponse.error);
      }
      
      // Purchase selected numbers
      console.log('Purchasing numbers...');
      const purchasePromises = selectedNumbers.map(number =>
        apiService.purchaseNumber(number, session.id, userResponse.data.user.id)
      );
      
      const purchaseResults = await Promise.all(purchasePromises);
      console.log('Purchase results:', purchaseResults);
      
      // Check if all purchases were successful
      const failedPurchases = purchaseResults.filter(result => !result.success);
      if (failedPurchases.length > 0) {
        throw new Error(failedPurchases[0].error);
      }
      
      // Update numbers state with purchased numbers
      const updatedNumbers = [...numbers];
      purchaseResults.forEach(result => {
        const index = updatedNumbers.findIndex(n => n.number === result.data.raffleNumber.number);
        if (index !== -1) {
          updatedNumbers[index] = result.data.raffleNumber;
        }
      });
      setNumbers(updatedNumbers);
      
      // Reset form and selection
      setShowUserInfoForm(false);
      setSelectedNumbers([]);
      
      // Show success message
      alert('Registration successful! Thank you for participating in the raffle.');
    } catch (err) {
      console.error('Failed to submit form:', err);
      alert(`Registration failed: ${err.message}`);
    }
  };

  const handleFormCancel = () => {
    setShowUserInfoForm(false);
  };

  // Show user info form if requested
  if (showUserInfoForm) {
    return (
      <div className="raffle-grid">
        <UserInfoForm
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
        />
      </div>
    );
  }

  // Show loading state
  if (loading) {
    return (
      <div className="raffle-grid">
        <div className="loading-message">
          Loading raffle numbers...
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="raffle-grid">
        <div className="error-message">
          <h3>Error Loading Raffle Numbers</h3>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="raffle-grid">
      <div className="raffle-grid__header">
        <h2>Raffle Numbers</h2>
        <p>Select available numbers for your raffle ticket</p>
      </div>
      
      <div className="raffle-grid__container">
        {numbers.map(({ number, status }) => (
          <RaffleNumber
            key={number}
            number={number}
            status={status}
            isSelected={selectedNumbers.includes(number)}
            onSelect={handleNumberSelect}
          />
        ))}
      </div>
      
      <div className="raffle-grid__footer">
        <div className="selected-count">
          Selected: {selectedNumbers.length} numbers
        </div>
        <button
          className="confirm-button"
          disabled={selectedNumbers.length === 0}
          onClick={handleConfirmSelection}
        >
          Confirm Selection
        </button>
      </div>
    </div>
  );
};

export default RaffleGrid;