import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function CakeBattle() {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  // ===== STATE =====
  const [cake1, setCake1] = useState(null);
  const [cake2, setCake2] = useState(null);
  const [voted, setVoted] = useState(false);
  const [selectedCake, setSelectedCake] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [userVotes, setUserVotes] = useState(0);
  const [showReward, setShowReward] = useState(false);
  const [rewardMessage, setRewardMessage] = useState('');
  const [battleHistory, setBattleHistory] = useState([]);
  const [streak, setStreak] = useState(0);
  const [tournamentMode, setTournamentMode] = useState(false);
  const [tournamentCakes, setTournamentCakes] = useState([]);
  const [tournamentRound, setTournamentRound] = useState(1);
  const [tournamentWinner, setTournamentWinner] = useState(null);
  const [timer, setTimer] = useState(30);
  const [timerActive, setTimerActive] = useState(false);
  const [showTimer, setShowTimer] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [totalBattles, setTotalBattles] = useState(0);
  const [votingHistory, setVotingHistory] = useState([]);
  const [showCelebration, setShowCelebration] = useState(false);

  // ===== ALL CAKES DATA =====
  const allCakes = [
    { id: 1, name: 'Chocolate Truffle Cake', price: 2450, image: '/images/cakes/birthday-chocolate.jpg', rating: 4.8, category: 'Chocolate' },
    { id: 2, name: 'Red Velvet Cake', price: 2200, image: '/images/cakes/wedding-red-velvet.jpg', rating: 4.7, category: 'Red Velvet' },
    { id: 3, name: 'Butterscotch Cake', price: 1850, image: '/images/cakes/birthday-caramel.jpg', rating: 4.6, category: 'Butterscotch' },
    { id: 4, name: 'Black Forest Cake', price: 2300, image: '/images/cakes/birthday-caramel.jpg', rating: 4.7, category: 'Chocolate' },
    { id: 5, name: 'Pineapple Cake', price: 2100, image: '/images/cakes/pineapple-cake.jpg', rating: 4.5, category: 'Fruit' },
    { id: 6, name: 'Vanilla Cake', price: 1800, image: '/images/cakes/birthday-vanilla.jpg', rating: 4.4, category: 'Vanilla' },
    { id: 7, name: 'Strawberry Cake', price: 2000, image: '/images/cakes/birthday-strawberry.jpg', rating: 4.6, category: 'Fruit' },
    { id: 8, name: 'Rainbow Cake', price: 2200, image: '/images/cakes/birthday-rainbow.jpg', rating: 4.8, category: 'Colorful' },
    { id: 9, name: 'Blueberry Cheesecake', price: 2600, image: '/images/cakes/blueberry-cheesecake.jpg', rating: 4.9, category: 'Cheesecake' },
    { id: 10, name: 'Strawberry Cheesecake', price: 2500, image: '/images/cakes/strawberry-cheesecake.jpg', rating: 4.8, category: 'Cheesecake' },
    { id: 11, name: 'Chocolate Cheesecake', price: 2700, image: '/images/cakes/chocolate-cheesecake.jpg', rating: 4.7, category: 'Cheesecake' },
    { id: 12, name: 'New York Cheesecake', price: 2400, image: '/images/cakes/new-york-cheesecake.jpg', rating: 4.6, category: 'Cheesecake' },
    { id: 13, name: 'Unicorn Party Cake', price: 3200, image: '/images/cakes/party-unicorn.jpg', rating: 4.9, category: 'Party' },
    { id: 14, name: 'Ice Cream Drip Cake', price: 2700, image: '/images/cakes/party-ice-cream-drip.jpg', rating: 4.7, category: 'Party' },
    { id: 15, name: 'Balloon Celebration Cake', price: 2600, image: '/images/cakes/party-balloon-cake.jpg', rating: 4.6, category: 'Party' },
    { id: 16, name: 'Golden Chocolate Cake', price: 1800, image: '/images/cakes/wedding-gold.jpg', rating: 4.9, category: 'Luxury' }
  ];

  // ===== VOTES STATE =====
  const [cakeVotes, setCakeVotes] = useState({});

  // ===== INITIALIZE =====
  useEffect(() => {
    // Load votes from localStorage
    const savedVotes = localStorage.getItem('cakeBattleVotes');
    if (savedVotes) {
      try {
        setCakeVotes(JSON.parse(savedVotes));
      } catch (e) {
        initializeVotes();
      }
    } else {
      initializeVotes();
    }

    // Load user votes count
    const savedUserVotes = localStorage.getItem('cakeBattleUserVotes');
    if (savedUserVotes) {
      setUserVotes(parseInt(savedUserVotes) || 0);
    }

    // Load streak
    const savedStreak = localStorage.getItem('cakeBattleStreak');
    if (savedStreak) {
      setStreak(parseInt(savedStreak) || 0);
    }

    // Load battle history
    const savedHistory = localStorage.getItem('cakeBattleHistory');
    if (savedHistory) {
      try {
        setBattleHistory(JSON.parse(savedHistory) || []);
      } catch (e) {
        setBattleHistory([]);
      }
    }

    // Load voting history
    const savedVotingHistory = localStorage.getItem('cakeVotingHistory');
    if (savedVotingHistory) {
      try {
        setVotingHistory(JSON.parse(savedVotingHistory) || []);
      } catch (e) {
        setVotingHistory([]);
      }
    }

    // Load total battles
    const savedTotalBattles = localStorage.getItem('cakeTotalBattles');
    if (savedTotalBattles) {
      setTotalBattles(parseInt(savedTotalBattles) || 0);
    }

    // Pick first battle
    pickNewBattle();
  }, []);

  // ===== INITIALIZE VOTES =====
  const initializeVotes = () => {
    const initialVotes = {};
    allCakes.forEach(cake => {
      initialVotes[cake.id] = Math.floor(Math.random() * 50) + 10;
    });
    setCakeVotes(initialVotes);
    localStorage.setItem('cakeBattleVotes', JSON.stringify(initialVotes));
  };

  // ===== PICK NEW BATTLE =====
  const pickNewBattle = () => {
    const shuffled = [...allCakes].sort(() => Math.random() - 0.5);
    let c1 = shuffled[0];
    let c2 = shuffled[1];
    
    while (c1.id === c2.id) {
      const shuffledAgain = [...allCakes].sort(() => Math.random() - 0.5);
      c2 = shuffledAgain[0];
    }
    
    setCake1(c1);
    setCake2(c2);
    setVoted(false);
    setSelectedCake(null);
    if (showTimer) {
      setTimer(30);
      setTimerActive(true);
    }
  };

  // ===== START TOURNAMENT =====
  const startTournament = () => {
    const shuffled = [...allCakes].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, 8);
    setTournamentCakes(selected);
    setTournamentRound(1);
    setTournamentWinner(null);
    setTournamentMode(true);
    setShowCelebration(false);
    setCake1(selected[0]);
    setCake2(selected[1]);
    setVoted(false);
    setSelectedCake(null);
  };

  // ===== HANDLE TOURNAMENT VOTE =====
  const handleTournamentVote = (cake) => {
    if (voted) return;
    
    setSelectedCake(cake);
    setVoted(true);
    
    const updatedVotes = { ...cakeVotes };
    updatedVotes[cake.id] = (updatedVotes[cake.id] || 0) + 1;
    setCakeVotes(updatedVotes);
    localStorage.setItem('cakeBattleVotes', JSON.stringify(updatedVotes));
    
    const newUserVotes = userVotes + 1;
    setUserVotes(newUserVotes);
    localStorage.setItem('cakeBattleUserVotes', String(newUserVotes));
    
    const newStreak = streak + 1;
    setStreak(newStreak);
    localStorage.setItem('cakeBattleStreak', String(newStreak));
    
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3000);
    
    setTimeout(() => {
      const currentIndex = tournamentCakes.indexOf(cake1);
      const nextIndex = currentIndex + 2;
      
      if (nextIndex < tournamentCakes.length) {
        setCake1(tournamentCakes[nextIndex]);
        setCake2(tournamentCakes[nextIndex + 1]);
        setVoted(false);
        setSelectedCake(null);
        setTournamentRound(tournamentRound + 1);
      } else {
        setTournamentWinner(cake);
        setShowCelebration(true);
        setTournamentMode(false);
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 5000);
      }
    }, 2000);
  };

  // ===== HANDLE VOTE =====
  const handleVote = (cake) => {
    if (voted) return;
    
    setSelectedCake(cake);
    setVoted(true);
    setTimerActive(false);
    
    const updatedVotes = { ...cakeVotes };
    updatedVotes[cake.id] = (updatedVotes[cake.id] || 0) + 1;
    setCakeVotes(updatedVotes);
    localStorage.setItem('cakeBattleVotes', JSON.stringify(updatedVotes));
    
    const newUserVotes = userVotes + 1;
    setUserVotes(newUserVotes);
    localStorage.setItem('cakeBattleUserVotes', String(newUserVotes));
    
    const newStreak = streak + 1;
    setStreak(newStreak);
    localStorage.setItem('cakeBattleStreak', String(newStreak));
    
    const newTotal = totalBattles + 1;
    setTotalBattles(newTotal);
    localStorage.setItem('cakeTotalBattles', String(newTotal));
    
    const battleEntry = {
      winner: cake.name,
      loser: cake.id === cake1.id ? cake2.name : cake1.name,
      date: new Date().toISOString()
    };
    const newHistory = [battleEntry, ...battleHistory].slice(0, 20);
    setBattleHistory(newHistory);
    localStorage.setItem('cakeBattleHistory', JSON.stringify(newHistory));
    
    const voteEntry = {
      cakeId: cake.id,
      cakeName: cake.name,
      date: new Date().toISOString()
    };
    const newVotingHistory = [voteEntry, ...votingHistory].slice(0, 50);
    setVotingHistory(newVotingHistory);
    localStorage.setItem('cakeVotingHistory', JSON.stringify(newVotingHistory));
    
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3000);
    
    if (newUserVotes % 5 === 0) {
      const rewards = ['10% OFF Coupon', 'Free Delivery', 'Free Cupcake', '20% OFF Next Order'];
      const reward = rewards[Math.floor(Math.random() * rewards.length)];
      setRewardMessage('🎉 You won: ' + reward + '!');
      setShowReward(true);
      setTimeout(() => setShowReward(false), 5000);
    }
  };

  // ===== GET LEADERBOARD =====
  const getLeaderboard = () => {
    const sorted = [...allCakes].sort((a, b) => {
      const votesA = cakeVotes[a.id] || 0;
      const votesB = cakeVotes[b.id] || 0;
      return votesB - votesA;
    });
    return sorted.slice(0, 10);
  };

  // ===== CALCULATE PERCENTAGE =====
  const getPercentage = (cakeId) => {
    if (!cake1 || !cake2 || !voted) return 0;
    const total = (cakeVotes[cake1.id] || 0) + (cakeVotes[cake2.id] || 0);
    if (total === 0) return 50;
    return Math.round(((cakeVotes[cakeId] || 0) / total) * 100);
  };

  // ===== RENDER STARS =====
  const renderStars = (rating) => {
    return '⭐'.repeat(Math.floor(rating)) + (rating % 1 >= 0.5 ? '⭐' : '');
  };

  // ===== HANDLE ADD TO CART =====
  const handleAddToCart = (cake) => {
    addToCart({
      id: cake.id,
      name: cake.name,
      price: cake.price,
      image: cake.image
    });
    alert('🎉 "' + cake.name + '" added to cart!');
  };

  // ===== CALCULATE WIN RATE =====
  const calculateWinRate = () => {
    if (votingHistory.length === 0) return 0;
    return Math.round((votingHistory.length / (totalBattles + 1)) * 100);
  };

  // ===== SHARE RESULTS =====
  const shareResults = () => {
    const text = '⚔️ I just voted in the Cake Battle! 🎂 Vote for your favorite cake at SmartBake Hub! #CakeBattle #SmartBakeHub';
    if (navigator.share) {
      navigator.share({ title: 'Cake Battle', text: text });
    } else {
      navigator.clipboard.writeText(text).then(() => {
        alert('📋 Results copied to clipboard! Share with friends!');
      }).catch(() => {
        alert('📋 Share: ' + text);
      });
    }
  };

  // ===== LEADERBOARD DATA =====
  const leaderboard = getLeaderboard();
  const totalVotes = Object.values(cakeVotes).reduce((sum, val) => sum + val, 0);

  // ===== TIMER EFFECT =====
  useEffect(() => {
    let interval;
    if (timerActive && timer > 0) {
      interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
    } else if (timer === 0 && timerActive && !voted) {
      setTimerActive(false);
      const randomCake = Math.random() > 0.5 ? cake1 : cake2;
      if (randomCake && !voted) {
        handleVote(randomCake);
      }
    }
    return () => clearInterval(interval);
  }, [timer, timerActive, voted, cake1, cake2]);

  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '30px 20px',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fff5f7 0%, #ffffff 50%, #fce4ec 100%)'
    }}>

      {/* ===== CONFETTI ===== */}
      {showConfetti && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          pointerEvents: 'none',
          zIndex: 1000,
          overflow: 'hidden'
        }}>
          {[...Array(100)].map((_, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                width: '8px',
                height: '8px',
                borderRadius: '2px',
                backgroundColor: ['#d81b60', '#FFD700', '#4CAF50', '#FF6B6B', '#2196F3', '#FF9800', '#9C27B0'][Math.floor(Math.random() * 7)],
                left: Math.random() * 100 + '%',
                top: '-10px',
                animation: 'confetti ' + (2 + Math.random() * 2) + 's ease-in forwards',
                animationDelay: Math.random() * 1.5 + 's',
                transform: 'rotate(' + Math.random() * 360 + 'deg)'
              }}
            />
          ))}
        </div>
      )}

      {/* ===== REWARD NOTIFICATION ===== */}
      {showReward && (
        <div style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: '#ffffff',
          padding: '30px 40px',
          borderRadius: '20px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
          zIndex: 1001,
          textAlign: 'center',
          border: '2px solid #FFD700',
          animation: 'bounce 0.5s ease'
        }}>
          <div style={{ fontSize: '48px' }}>🎁</div>
          <h2 style={{ fontSize: '24px', color: '#4a1a2a', fontWeight: 'bold' }}>{rewardMessage}</h2>
          <p style={{ color: '#5d3a4a' }}>Keep voting to earn more rewards!</p>
        </div>
      )}

      {/* ===== TOURNAMENT WINNER CELEBRATION ===== */}
      {showCelebration && tournamentWinner && (
        <div style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: '#ffffff',
          padding: '40px 50px',
          borderRadius: '20px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
          zIndex: 1001,
          textAlign: 'center',
          border: '3px solid #FFD700',
          animation: 'bounce 0.5s ease'
        }}>
          <div style={{ fontSize: '64px' }}>🏆</div>
          <h2 style={{ fontSize: '28px', color: '#4a1a2a', fontWeight: 'bold' }}>Tournament Winner!</h2>
          <div style={{ fontSize: '24px', color: '#d81b60', fontWeight: 'bold', marginTop: '10px' }}>
            {tournamentWinner.name}
          </div>
          <p style={{ color: '#5d3a4a', marginTop: '5px' }}>The champion has been crowned! 🎉</p>
          <button
            onClick={() => {
              setShowCelebration(false);
              setTournamentWinner(null);
              pickNewBattle();
            }}
            style={{
              marginTop: '15px',
              padding: '10px 30px',
              backgroundColor: '#d81b60',
              color: '#fff',
              border: 'none',
              borderRadius: '25px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            Continue Battling
          </button>
        </div>
      )}

      {/* ===== HERO SECTION ===== */}
      <div style={{
        textAlign: 'center',
        padding: '40px 20px 30px',
        background: 'linear-gradient(135deg, #d81b60 0%, #ad1457 50%, #1a1a2e 100%)',
        borderRadius: '20px',
        marginBottom: '30px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          fontSize: '150px',
          opacity: 0.05
        }}>⚔️</div>
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '-30px',
          fontSize: '120px',
          opacity: 0.05
        }}>🏆</div>
        
        <h1 style={{
          fontSize: '38px',
          color: '#ffffff',
          fontWeight: 'bold',
          marginBottom: '8px',
          position: 'relative',
          zIndex: 1
        }}>
          ⚔️ Cake Battle
        </h1>
        <p style={{
          fontSize: '16px',
          color: 'rgba(255,255,255,0.9)',
          maxWidth: '500px',
          margin: '0 auto',
          position: 'relative',
          zIndex: 1
        }}>
          Vote for your favorite cake and help it become the champion!
        </p>

        <div style={{
          display: 'flex',
          gap: '15px',
          justifyContent: 'center',
          marginTop: '15px',
          flexWrap: 'wrap',
          position: 'relative',
          zIndex: 1
        }}>
          <div style={{
            backgroundColor: 'rgba(255,255,255,0.1)',
            padding: '6px 16px',
            borderRadius: '10px',
            color: '#fff',
            fontSize: '14px'
          }}>
            🏆 Total Votes: {totalVotes}
          </div>
          <div style={{
            backgroundColor: 'rgba(255,255,255,0.1)',
            padding: '6px 16px',
            borderRadius: '10px',
            color: '#fff',
            fontSize: '14px'
          }}>
            ⭐ Your Votes: {userVotes}
          </div>
          <div style={{
            backgroundColor: 'rgba(255,215,0,0.2)',
            padding: '6px 16px',
            borderRadius: '10px',
            color: '#FFD700',
            fontSize: '14px'
          }}>
            🔥 Streak: {streak}
          </div>
          <div style={{
            backgroundColor: 'rgba(255,255,255,0.1)',
            padding: '6px 16px',
            borderRadius: '10px',
            color: '#fff',
            fontSize: '14px'
          }}>
            ⚔️ Battles: {totalBattles}
          </div>
        </div>
      </div>

      {/* ===== QUICK ACTION BUTTONS ===== */}
      <div style={{
        display: 'flex',
        gap: '12px',
        marginBottom: '25px',
        justifyContent: 'center',
        flexWrap: 'wrap'
      }}>
        <button
          onClick={() => {
            setShowLeaderboard(false);
            setShowAnalytics(false);
            setTournamentMode(false);
            pickNewBattle();
          }}
          style={{
            padding: '10px 25px',
            backgroundColor: !showLeaderboard && !showAnalytics && !tournamentMode ? '#d81b60' : '#ffffff',
            color: !showLeaderboard && !showAnalytics && !tournamentMode ? '#ffffff' : '#4a1a2a',
            border: !showLeaderboard && !showAnalytics && !tournamentMode ? 'none' : '2px solid #fce4ec',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
        >
          ⚔️ Battle Arena
        </button>
        <button
          onClick={() => {
            setShowLeaderboard(true);
            setShowAnalytics(false);
            setTournamentMode(false);
          }}
          style={{
            padding: '10px 25px',
            backgroundColor: showLeaderboard ? '#d81b60' : '#ffffff',
            color: showLeaderboard ? '#ffffff' : '#4a1a2a',
            border: showLeaderboard ? 'none' : '2px solid #fce4ec',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
        >
          🏆 Leaderboard
        </button>
        <button
          onClick={() => {
            setShowAnalytics(true);
            setShowLeaderboard(false);
            setTournamentMode(false);
          }}
          style={{
            padding: '10px 25px',
            backgroundColor: showAnalytics ? '#d81b60' : '#ffffff',
            color: showAnalytics ? '#ffffff' : '#4a1a2a',
            border: showAnalytics ? 'none' : '2px solid #fce4ec',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
        >
          📊 Analytics
        </button>
        <button
          onClick={() => {
            setTournamentMode(true);
            setShowLeaderboard(false);
            setShowAnalytics(false);
            startTournament();
          }}
          style={{
            padding: '10px 25px',
            backgroundColor: tournamentMode ? '#d81b60' : '#ffffff',
            color: tournamentMode ? '#ffffff' : '#4a1a2a',
            border: tournamentMode ? 'none' : '2px solid #fce4ec',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
        >
          🏆 Tournament
        </button>
        <button
          onClick={() => {
            setShowTimer(!showTimer);
            if (!showTimer) {
              setTimer(30);
              setTimerActive(true);
            } else {
              setTimerActive(false);
            }
          }}
          style={{
            padding: '10px 25px',
            backgroundColor: showTimer ? '#d81b60' : '#ffffff',
            color: showTimer ? '#ffffff' : '#4a1a2a',
            border: showTimer ? 'none' : '2px solid #fce4ec',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
        >
          ⏱️ {showTimer ? 'Timer On' : 'Timer Off'}
        </button>
        <button
          onClick={shareResults}
          style={{
            padding: '10px 25px',
            backgroundColor: '#1a1a2e',
            color: '#fff',
            border: 'none',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#16213e';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = '#1a1a2e';
          }}
        >
          📤 Share
        </button>
      </div>

      {/* ===== TOURNAMENT MODE ===== */}
      {tournamentMode && (
        <div style={{
          backgroundColor: '#ffffff',
          padding: '20px',
          borderRadius: '16px',
          border: '2px solid #FFD700',
          marginBottom: '20px',
          textAlign: 'center'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px'
          }}>
            <div>
              <h3 style={{ fontSize: '18px', color: '#4a1a2a', fontWeight: 'bold' }}>
                🏆 Tournament Mode
              </h3>
              <p style={{ fontSize: '13px', color: '#5d3a4a' }}>
                Round {tournamentRound} of 4 • 8 cakes competing
              </p>
            </div>
            <div style={{
              display: 'flex',
              gap: '8px'
            }}>
              {[1, 2, 3, 4].map((round) => (
                <div
                  key={round}
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    backgroundColor: round <= tournamentRound ? '#4CAF50' : '#fce4ec',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    color: round <= tournamentRound ? '#fff' : '#5d3a4a'
                  }}
                >
                  {round}
                </div>
              ))}
            </div>
          </div>
          <div style={{
            marginTop: '10px',
            padding: '8px',
            backgroundColor: '#fdf2f5',
            borderRadius: '8px',
            fontSize: '13px',
            color: '#5d3a4a'
          }}>
            🎯 Winner advances to the next round!
          </div>
        </div>
      )}

      {/* ===== TIMER DISPLAY ===== */}
      {showTimer && !voted && !tournamentMode && (
        <div style={{
          textAlign: 'center',
          marginBottom: '15px',
          fontSize: '18px',
          fontWeight: 'bold',
          color: timer <= 5 ? '#f44336' : '#4a1a2a'
        }}>
          ⏱️ Time: {timer}s {timer <= 5 && '⚠️ Hurry!'}
        </div>
      )}

      {/* ===== BATTLE ARENA ===== */}
      {!showLeaderboard && !showAnalytics && cake1 && cake2 && !tournamentMode && (
        <>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr auto 1fr',
            gap: '20px',
            alignItems: 'center',
            marginBottom: '30px'
          }}>
            {/* Cake 1 */}
            <div
              onClick={() => !voted && handleVote(cake1)}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                padding: '25px',
                border: selectedCake?.id === cake1.id ? '3px solid #4CAF50' : voted && selectedCake?.id !== cake1.id ? '3px solid #f44336' : '2px solid #fce4ec',
                cursor: voted ? 'default' : 'pointer',
                transition: 'all 0.3s ease',
                textAlign: 'center',
                opacity: voted && selectedCake?.id !== cake1.id ? 0.5 : 1,
                transform: selectedCake?.id === cake1.id ? 'scale(1.02)' : 'scale(1)'
              }}
              onMouseEnter={(e) => {
                if (!voted) {
                  e.currentTarget.style.transform = 'scale(1.02)';
                  e.currentTarget.style.borderColor = '#d81b60';
                }
              }}
              onMouseLeave={(e) => {
                if (!voted) {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.borderColor = '#fce4ec';
                }
              }}
            >
              <img
                src={cake1.image}
                alt={cake1.name}
                style={{
                  width: '100%',
                  height: '200px',
                  objectFit: 'cover',
                  borderRadius: '12px',
                  marginBottom: '12px'
                }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://via.placeholder.com/400x200/fdf2f5/d81b60?text=🎂';
                }}
              />
              <h3 style={{
                fontSize: '20px',
                color: '#4a1a2a',
                fontWeight: 'bold'
              }}>
                {cake1.name}
              </h3>
              <div style={{ fontSize: '14px', color: '#FFB800' }}>
                {renderStars(cake1.rating)}
              </div>
              <div style={{
                fontSize: '18px',
                fontWeight: 'bold',
                color: '#d81b60',
                marginTop: '4px'
              }}>
                Rs. {cake1.price}
              </div>
              <div style={{
                fontSize: '13px',
                color: '#5d3a4a',
                marginTop: '4px'
              }}>
                {cake1.category}
              </div>

              {voted && (
                <div style={{
                  marginTop: '12px',
                  padding: '8px',
                  backgroundColor: selectedCake?.id === cake1.id ? '#e8f5e9' : '#ffebee',
                  borderRadius: '10px',
                  color: selectedCake?.id === cake1.id ? '#4CAF50' : '#f44336',
                  fontWeight: 'bold'
                }}>
                  {selectedCake?.id === cake1.id ? '✅ You Voted!' : getPercentage(cake1.id) + '%'}
                </div>
              )}

              {!voted && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleVote(cake1);
                  }}
                  style={{
                    marginTop: '12px',
                    padding: '10px 30px',
                    backgroundColor: '#d81b60',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '25px',
                    fontSize: '15px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = '#ad1457';
                    e.target.style.transform = 'scale(1.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = '#d81b60';
                    e.target.style.transform = 'scale(1)';
                  }}
                >
                  🗳️ Vote
                </button>
              )}
            </div>

            {/* VS */}
            <div style={{
              fontSize: '48px',
              fontWeight: 'bold',
              color: '#d81b60',
              textAlign: 'center',
              textShadow: '0 4px 20px rgba(216,27,96,0.2)'
            }}>
              ⚔️
              <div style={{
                fontSize: '14px',
                color: '#5d3a4a',
                marginTop: '5px'
              }}>
                {voted ? 'VS' : 'VS'}
              </div>
            </div>

            {/* Cake 2 */}
            <div
              onClick={() => !voted && handleVote(cake2)}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                padding: '25px',
                border: selectedCake?.id === cake2.id ? '3px solid #4CAF50' : voted && selectedCake?.id !== cake2.id ? '3px solid #f44336' : '2px solid #fce4ec',
                cursor: voted ? 'default' : 'pointer',
                transition: 'all 0.3s ease',
                textAlign: 'center',
                opacity: voted && selectedCake?.id !== cake2.id ? 0.5 : 1,
                transform: selectedCake?.id === cake2.id ? 'scale(1.02)' : 'scale(1)'
              }}
              onMouseEnter={(e) => {
                if (!voted) {
                  e.currentTarget.style.transform = 'scale(1.02)';
                  e.currentTarget.style.borderColor = '#d81b60';
                }
              }}
              onMouseLeave={(e) => {
                if (!voted) {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.borderColor = '#fce4ec';
                }
              }}
            >
              <img
                src={cake2.image}
                alt={cake2.name}
                style={{
                  width: '100%',
                  height: '200px',
                  objectFit: 'cover',
                  borderRadius: '12px',
                  marginBottom: '12px'
                }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://via.placeholder.com/400x200/fdf2f5/d81b60?text=🎂';
                }}
              />
              <h3 style={{
                fontSize: '20px',
                color: '#4a1a2a',
                fontWeight: 'bold'
              }}>
                {cake2.name}
              </h3>
              <div style={{ fontSize: '14px', color: '#FFB800' }}>
                {renderStars(cake2.rating)}
              </div>
              <div style={{
                fontSize: '18px',
                fontWeight: 'bold',
                color: '#d81b60',
                marginTop: '4px'
              }}>
                Rs. {cake2.price}
              </div>
              <div style={{
                fontSize: '13px',
                color: '#5d3a4a',
                marginTop: '4px'
              }}>
                {cake2.category}
              </div>

              {voted && (
                <div style={{
                  marginTop: '12px',
                  padding: '8px',
                  backgroundColor: selectedCake?.id === cake2.id ? '#e8f5e9' : '#ffebee',
                  borderRadius: '10px',
                  color: selectedCake?.id === cake2.id ? '#4CAF50' : '#f44336',
                  fontWeight: 'bold'
                }}>
                  {selectedCake?.id === cake2.id ? '✅ You Voted!' : getPercentage(cake2.id) + '%'}
                </div>
              )}

              {!voted && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleVote(cake2);
                  }}
                  style={{
                    marginTop: '12px',
                    padding: '10px 30px',
                    backgroundColor: '#d81b60',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '25px',
                    fontSize: '15px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = '#ad1457';
                    e.target.style.transform = 'scale(1.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = '#d81b60';
                    e.target.style.transform = 'scale(1)';
                  }}
                >
                  🗳️ Vote
                </button>
              )}
            </div>
          </div>

          {/* Next Battle Button */}
          {voted && (
            <div style={{ textAlign: 'center' }}>
              <button
                onClick={() => {
                  pickNewBattle();
                  setShowConfetti(true);
                  setTimeout(() => setShowConfetti(false), 2000);
                }}
                style={{
                  padding: '14px 40px',
                  backgroundColor: '#d81b60',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '30px',
                  fontSize: '18px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 20px rgba(216,27,96,0.25)'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = '#ad1457';
                  e.target.style.transform = 'scale(1.05)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = '#d81b60';
                  e.target.style.transform = 'scale(1)';
                }}
              >
                ⚔️ Next Battle
              </button>
            </div>
          )}
        </>
      )}

      {/* ===== TOURNAMENT BATTLE ===== */}
      {tournamentMode && cake1 && cake2 && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
          gap: '20px',
          alignItems: 'center',
          marginBottom: '30px'
        }}>
          {/* Tournament Cake 1 */}
          <div
            onClick={() => !voted && handleTournamentVote(cake1)}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '25px',
              border: selectedCake?.id === cake1.id ? '3px solid #4CAF50' : voted && selectedCake?.id !== cake1.id ? '3px solid #f44336' : '2px solid #fce4ec',
              cursor: voted ? 'default' : 'pointer',
              transition: 'all 0.3s ease',
              textAlign: 'center',
              opacity: voted && selectedCake?.id !== cake1.id ? 0.5 : 1
            }}
          >
            <img
              src={cake1.image}
              alt={cake1.name}
              style={{
                width: '100%',
                height: '200px',
                objectFit: 'cover',
                borderRadius: '12px',
                marginBottom: '12px'
              }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://via.placeholder.com/400x200/fdf2f5/d81b60?text=🎂';
              }}
            />
            <h3 style={{ fontSize: '20px', color: '#4a1a2a', fontWeight: 'bold' }}>{cake1.name}</h3>
            <div style={{ fontSize: '14px', color: '#FFB800' }}>{renderStars(cake1.rating)}</div>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#d81b60', marginTop: '4px' }}>
              Rs. {cake1.price}
            </div>

            {!voted && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleTournamentVote(cake1);
                }}
                style={{
                  marginTop: '12px',
                  padding: '10px 30px',
                  backgroundColor: '#d81b60',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '25px',
                  fontSize: '15px',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                🗳️ Vote
              </button>
            )}
            {voted && selectedCake?.id === cake1.id && (
              <div style={{ marginTop: '12px', padding: '8px', backgroundColor: '#e8f5e9', borderRadius: '10px', color: '#4CAF50', fontWeight: 'bold' }}>
                ✅ Winner!
              </div>
            )}
          </div>

          <div style={{ fontSize: '48px', fontWeight: 'bold', color: '#d81b60', textAlign: 'center' }}>
            ⚔️
            <div style={{ fontSize: '14px', color: '#5d3a4a', marginTop: '5px' }}>
              Round {tournamentRound}
            </div>
          </div>

          {/* Tournament Cake 2 */}
          <div
            onClick={() => !voted && handleTournamentVote(cake2)}
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '25px',
              border: selectedCake?.id === cake2.id ? '3px solid #4CAF50' : voted && selectedCake?.id !== cake2.id ? '3px solid #f44336' : '2px solid #fce4ec',
              cursor: voted ? 'default' : 'pointer',
              transition: 'all 0.3s ease',
              textAlign: 'center',
              opacity: voted && selectedCake?.id !== cake2.id ? 0.5 : 1
            }}
          >
            <img
              src={cake2.image}
              alt={cake2.name}
              style={{
                width: '100%',
                height: '200px',
                objectFit: 'cover',
                borderRadius: '12px',
                marginBottom: '12px'
              }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://via.placeholder.com/400x200/fdf2f5/d81b60?text=🎂';
              }}
            />
            <h3 style={{ fontSize: '20px', color: '#4a1a2a', fontWeight: 'bold' }}>{cake2.name}</h3>
            <div style={{ fontSize: '14px', color: '#FFB800' }}>{renderStars(cake2.rating)}</div>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#d81b60', marginTop: '4px' }}>
              Rs. {cake2.price}
            </div>

            {!voted && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleTournamentVote(cake2);
                }}
                style={{
                  marginTop: '12px',
                  padding: '10px 30px',
                  backgroundColor: '#d81b60',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '25px',
                  fontSize: '15px',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                🗳️ Vote
              </button>
            )}
            {voted && selectedCake?.id === cake2.id && (
              <div style={{ marginTop: '12px', padding: '8px', backgroundColor: '#e8f5e9', borderRadius: '10px', color: '#4CAF50', fontWeight: 'bold' }}>
                ✅ Winner!
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===== LEADERBOARD ===== */}
      {showLeaderboard && (
        <div style={{
          backgroundColor: '#ffffff',
          padding: '25px',
          borderRadius: '16px',
          border: '1px solid #fce4ec'
        }}>
          <h2 style={{
            fontSize: '24px',
            color: '#4a1a2a',
            fontWeight: 'bold',
            marginBottom: '20px',
            textAlign: 'center'
          }}>
            🏆 Cake Leaderboard
          </h2>
          <p style={{
            textAlign: 'center',
            color: '#5d3a4a',
            marginBottom: '20px',
            fontSize: '14px'
          }}>
            Top 10 most voted cakes of all time!
          </p>

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
          }}>
            {leaderboard.map((cake, index) => {
              const votes = cakeVotes[cake.id] || 0;
              const maxVotes = leaderboard.length > 0 ? cakeVotes[leaderboard[0].id] || 1 : 1;
              const percentage = Math.round((votes / maxVotes) * 100);
              
              return (
                <div
                  key={cake.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '15px',
                    padding: '12px 15px',
                    backgroundColor: index === 0 ? '#fff8e1' : index === 1 ? '#f5f5f5' : index === 2 ? '#fbe9e7' : '#fdf2f5',
                    borderRadius: '12px',
                    border: index === 0 ? '2px solid #FFD700' : '1px solid #fce4ec',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateX(5px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateX(0)';
                  }}
                >
                  <div style={{
                    width: '30px',
                    fontSize: '20px',
                    fontWeight: 'bold',
                    color: index === 0 ? '#FFD700' : index === 1 ? '#C0C0C0' : index === 2 ? '#CD7F32' : '#5d3a4a'
                  }}>
                    {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '#' + (index + 1)}
                  </div>
                  
                  <img
                    src={cake.image}
                    alt={cake.name}
                    style={{
                      width: '50px',
                      height: '50px',
                      objectFit: 'cover',
                      borderRadius: '8px'
                    }}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://via.placeholder.com/50x50/fdf2f5/d81b60?text=🎂';
                    }}
                  />
                  
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontSize: '15px',
                      fontWeight: 'bold',
                      color: '#4a1a2a'
                    }}>
                      {cake.name}
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: '#5d3a4a'
                    }}>
                      {cake.category} • Rs. {cake.price}
                    </div>
                  </div>
                  
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                  }}>
                    <div style={{
                      width: '100px',
                      height: '8px',
                      backgroundColor: '#fce4ec',
                      borderRadius: '4px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        width: percentage + '%',
                        height: '100%',
                        backgroundColor: index === 0 ? '#FFD700' : index === 1 ? '#C0C0C0' : index === 2 ? '#CD7F32' : '#d81b60',
                        borderRadius: '4px',
                        transition: 'width 0.5s ease'
                      }} />
                    </div>
                    <div style={{
                      fontSize: '14px',
                      fontWeight: 'bold',
                      color: '#4a1a2a',
                      minWidth: '40px'
                    }}>
                      {votes} 🗳️
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      navigate('/products');
                    }}
                    style={{
                      padding: '4px 12px',
                      backgroundColor: '#d81b60',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '12px',
                      fontSize: '11px',
                      cursor: 'pointer'
                    }}
                  >
                    View
                  </button>
                </div>
              );
            })}
          </div>

          {leaderboard.length === 0 && (
            <div style={{
              textAlign: 'center',
              padding: '40px',
              color: '#5d3a4a'
            }}>
              No votes yet! Be the first to vote!
            </div>
          )}
        </div>
      )}

      {/* ===== ANALYTICS ===== */}
      {showAnalytics && (
        <div style={{
          backgroundColor: '#ffffff',
          padding: '25px',
          borderRadius: '16px',
          border: '1px solid #fce4ec'
        }}>
          <h2 style={{
            fontSize: '24px',
            color: '#4a1a2a',
            fontWeight: 'bold',
            marginBottom: '20px',
            textAlign: 'center'
          }}>
            📊 Your Analytics
          </h2>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '15px',
            marginBottom: '20px'
          }}>
            <div style={{
              backgroundColor: '#fdf2f5',
              padding: '15px',
              borderRadius: '12px',
              textAlign: 'center',
              border: '1px solid #fce4ec'
            }}>
              <div style={{ fontSize: '28px' }}>🗳️</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4a1a2a' }}>{userVotes}</div>
              <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Total Votes</div>
            </div>
            <div style={{
              backgroundColor: '#fdf2f5',
              padding: '15px',
              borderRadius: '12px',
              textAlign: 'center',
              border: '1px solid #fce4ec'
            }}>
              <div style={{ fontSize: '28px' }}>🔥</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4a1a2a' }}>{streak}</div>
              <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Current Streak</div>
            </div>
            <div style={{
              backgroundColor: '#fdf2f5',
              padding: '15px',
              borderRadius: '12px',
              textAlign: 'center',
              border: '1px solid #fce4ec'
            }}>
              <div style={{ fontSize: '28px' }}>⚔️</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4a1a2a' }}>{totalBattles}</div>
              <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Total Battles</div>
            </div>
            <div style={{
              backgroundColor: '#fdf2f5',
              padding: '15px',
              borderRadius: '12px',
              textAlign: 'center',
              border: '1px solid #fce4ec'
            }}>
              <div style={{ fontSize: '28px' }}>📈</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4a1a2a' }}>{calculateWinRate()}%</div>
              <div style={{ fontSize: '12px', color: '#5d3a4a' }}>Win Rate</div>
            </div>
          </div>

          {votingHistory.length > 0 && (
            <div>
              <h3 style={{
                fontSize: '16px',
                color: '#4a1a2a',
                fontWeight: 'bold',
                marginBottom: '10px'
              }}>
                📜 Recent Votes
              </h3>
              <div style={{
                display: 'flex',
                gap: '10px',
                flexWrap: 'wrap'
              }}>
                {votingHistory.slice(0, 10).map((vote, index) => (
                  <div
                    key={index}
                    style={{
                      backgroundColor: '#fdf2f5',
                      padding: '4px 12px',
                      borderRadius: '15px',
                      fontSize: '12px',
                      color: '#4a1a2a',
                      border: '1px solid #fce4ec'
                    }}
                  >
                    🎂 {vote.cakeName}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===== BATTLE HISTORY ===== */}
      {battleHistory.length > 0 && !showLeaderboard && !showAnalytics && !tournamentMode && (
        <div style={{
          marginTop: '30px',
          backgroundColor: '#ffffff',
          padding: '20px',
          borderRadius: '16px',
          border: '1px solid #fce4ec'
        }}>
          <h3 style={{
            fontSize: '16px',
            color: '#4a1a2a',
            fontWeight: 'bold',
            marginBottom: '10px'
          }}>
            📜 Recent Battles
          </h3>
          <div style={{
            display: 'flex',
            gap: '10px',
            flexWrap: 'wrap'
          }}>
            {battleHistory.slice(0, 5).map((battle, index) => (
              <div
                key={index}
                style={{
                  backgroundColor: '#fdf2f5',
                  padding: '6px 14px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  color: '#4a1a2a',
                  border: '1px solid #fce4ec'
                }}
              >
                🏆 {battle.winner} beat {battle.loser}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== TRUST BADGES ===== */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '15px',
        padding: '20px',
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        border: '1px solid #fce4ec',
        textAlign: 'center',
        marginTop: '25px'
      }}>
        <div>
          <div style={{ fontSize: '28px' }}>⚔️</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Battle Arena</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Vote for favorites</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>🏆</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Leaderboard</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>See top cakes</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>🎁</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Rewards</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Earn coupons</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>🔥</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Streak</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Keep voting daily</div>
        </div>
      </div>

      {/* ===== ANIMATIONS ===== */}
      <style>{`
        @keyframes confetti {
          0% {
            top: -10px;
            transform: rotate(0deg) scale(1);
            opacity: 1;
          }
          100% {
            top: 110vh;
            transform: rotate(720deg) scale(0);
            opacity: 0;
          }
        }
        @keyframes bounce {
          0%, 100% { transform: translate(-50%, -50%) scale(1); }
          50% { transform: translate(-50%, -50%) scale(1.1); }
        }
      `}</style>

    </div>
  );
}

export default CakeBattle;