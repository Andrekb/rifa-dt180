import React from 'react';
import './RaffleNumber.css';

const RaffleNumber = ({ number, status, isSelected, onSelect }) => {
  const handleClick = () => {
    if (status === 'available') {
      onSelect(number);
    }
  };

  // Format number to 4 digits with leading zeros
  const formattedNumber = number.toString().padStart(4, '0');

  return (
    <div 
      className={`raffle-number raffle-number--${status} ${isSelected ? 'raffle-number--selected' : ''}`}
      onClick={handleClick}
    >
      {formattedNumber}
    </div>
  );
};

export default RaffleNumber;