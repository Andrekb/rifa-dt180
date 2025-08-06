import React from 'react';
import RaffleGrid from './components/RaffleGrid';
import './App.css';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>Raffle Website</h1>
        <p>Select your raffle numbers below</p>
      </header>
      <main>
        <RaffleGrid />
      </main>
    </div>
  );
}

export default App;
