import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function PersonalityTest() {
  const navigate = useNavigate();

  // ===== STATE =====
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [selectedPersonality, setSelectedPersonality] = useState(null);
  const [resultCakes, setResultCakes] = useState([]);

  // ===== QUESTIONS DATA =====
  var questions = [
    {
      id: 1,
      question: '🎂 What is your favorite cake flavor?',
      options: [
        { text: 'Vanilla - Classic and simple', value: 'classic' },
        { text: 'Chocolate - Rich and indulgent', value: 'chocolate' },
        { text: 'Strawberry - Sweet and fruity', value: 'romantic' },
        { text: 'Something unique and adventurous!', value: 'adventurous' }
      ]
    },
    {
      id: 2,
      question: '🎨 How do you like your cake decorated?',
      options: [
        { text: 'Elegant and minimal - Less is more', value: 'classic' },
        { text: 'Colorful and fun - The more color the better!', value: 'adventurous' },
        { text: 'Romantic with flowers and hearts', value: 'romantic' },
        { text: 'Chocolate overload with drips', value: 'chocolate' }
      ]
    },
    {
      id: 3,
      question: '❤️ What is your favorite dessert?',
      options: [
        { text: 'Cheesecake - Creamy and rich', value: 'classic' },
        { text: 'Brownies - Fudgy and chocolatey', value: 'chocolate' },
        { text: 'Fruit tart - Fresh and light', value: 'healthy' },
        { text: 'Ice cream sundae - Fun and playful', value: 'adventurous' }
      ]
    },
    {
      id: 4,
      question: '🎉 What kind of events do you love most?',
      options: [
        { text: 'Elegant dinner parties', value: 'classic' },
        { text: 'Fun birthday parties', value: 'adventurous' },
        { text: 'Romantic candlelit dinners', value: 'romantic' },
        { text: 'Cozy movie nights with friends', value: 'chocolate' }
      ]
    },
    {
      id: 5,
      question: '🌿 Which phrase describes you best?',
      options: [
        { text: 'Traditional and timeless', value: 'classic' },
        { text: 'Bold and adventurous', value: 'adventurous' },
        { text: 'Sweet and sentimental', value: 'romantic' },
        { text: 'Passionate and intense', value: 'chocolate' }
      ]
    },
    {
      id: 6,
      question: '☕ What is your favorite drink pairing?',
      options: [
        { text: 'Coffee - Strong and classic', value: 'classic' },
        { text: 'Hot chocolate - Rich and comforting', value: 'chocolate' },
        { text: 'Rose tea - Floral and elegant', value: 'romantic' },
        { text: 'Fruit smoothie - Fresh and healthy', value: 'healthy' }
      ]
    },
    {
      id: 7,
      question: '🌈 Which color palette attracts you most?',
      options: [
        { text: 'Whites and gold - Elegant and classy', value: 'classic' },
        { text: 'Bright rainbow - Fun and vibrant', value: 'adventurous' },
        { text: 'Pinks and reds - Romantic and warm', value: 'romantic' },
        { text: 'Deep browns - Rich and cozy', value: 'chocolate' }
      ]
    },
    {
      id: 8,
      question: '🎂 What size cake would you prefer?',
      options: [
        { text: 'Small and intimate - Just for 2', value: 'romantic' },
        { text: 'Medium - Perfect for sharing', value: 'classic' },
        { text: 'Large - The more the merrier!', value: 'adventurous' },
        { text: 'Doesn\'t matter - Just make it chocolate!', value: 'chocolate' }
      ]
    }
  ];

  // ===== PERSONALITY TYPES =====
  var personalityTypes = {
    classic: {
      name: 'Classic Lover 👑',
      description: 'You appreciate timeless elegance and traditional flavors. You know what you like and stick to it!',
      color: '#FFD700',
      bgColor: '#fff8e1',
      recommendations: [
        { id: 1, name: 'Vanilla Classic Cake', price: 1600, image: '/images/cakes/birthday-vanilla.jpg' },
        { id: 2, name: 'Red Velvet Romance', price: 2200, image: '/images/cakes/wedding-red-velvet.jpg' },
        { id: 3, name: 'White & Gold Elegance', price: 3800, image: '/images/cakes/grad-white-gold.jpg' }
      ]
    },
    adventurous: {
      name: 'Adventurous Spirit 🌟',
      description: 'You love trying new things and embracing vibrant experiences. Life is an adventure, and so is your cake!',
      color: '#9C27B0',
      bgColor: '#f3e5f5',
      recommendations: [
        { id: 4, name: 'Rainbow Celebration Cake', price: 2500, image: '/images/cakes/birthday-rainbow.jpg' },
        { id: 5, name: 'Blueberry Bliss Cake', price: 2050, image: '/images/cakes/blueberry-cake.jpg' },
        { id: 6, name: 'Caramel Dream Cake', price: 1800, image: '/images/cakes/birthday-caramel.jpg' }
      ]
    },
    romantic: {
      name: 'Romantic Dreamer 💕',
      description: 'You love all things sweet, beautiful, and heartfelt. Your cake should be as lovely as your heart!',
      color: '#e91e63',
      bgColor: '#fce4ec',
      recommendations: [
        { id: 7, name: 'Strawberry Dream Cake', price: 1850, image: '/images/cakes/birthday-strawberry.jpg' },
        { id: 8, name: 'Rose Blossom Cake', price: 3900, image: '/images/cakes/wedding-rose.jpg' },
        { id: 9, name: 'Pastel Floral Cake', price: 3400, image: '/images/cakes/grad-pastel-floral.jpg' }
      ]
    },
    chocolate: {
      name: 'Chocolate Obsessed 🍫',
      description: 'For you, chocolate is not just a flavor - it\'s a way of life. Rich, dark, and absolutely irresistible!',
      color: '#4E342E',
      bgColor: '#efebe9',
      recommendations: [
        { id: 10, name: 'Chocolate Truffle Cake', price: 2200, image: '/images/cakes/birthday-chocolate.jpg' },
        { id: 11, name: 'Chocolate Drip Cake', price: 3500, image: '/images/cakes/grad-chocolate-drip.jpg' },
        { id: 12, name: 'Chocolate Elegance', price: 3500, image: '/images/cakes/wedding-chocolate.jpg' }
      ]
    },
    healthy: {
      name: 'Healthy Baker 🌿',
      description: 'You believe in balance - indulging in treats that are both delicious and made with wholesome ingredients!',
      color: '#4CAF50',
      bgColor: '#e8f5e9',
      recommendations: [
        { id: 13, name: 'Fresh Fruit Delight', price: 2100, image: '/images/cakes/birthday-fruit.jpg' },
        { id: 14, name: 'Mango Paradise Cake', price: 1950, image: '/images/cakes/birthday-mango.jpg' },
        { id: 15, name: 'Classic Fruit Cake', price: 2500, image: '/images/cakes/anniversary-fruit.jpg' }
      ]
    }
  };

  // ===== HANDLE ANSWER SELECTION =====
  var handleSelectOption = function(value) {
    var newAnswers = answers.slice();
    newAnswers[currentQuestion] = value;
    setAnswers(newAnswers);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      calculateResults(newAnswers);
    }
  };

  // ===== CALCULATE RESULTS =====
  var calculateResults = function(finalAnswers) {
    var scores = {
      classic: 0,
      adventurous: 0,
      romantic: 0,
      chocolate: 0,
      healthy: 0
    };

    for (var i = 0; i < finalAnswers.length; i++) {
      var answer = finalAnswers[i];
      if (scores[answer] !== undefined) {
        scores[answer] = scores[answer] + 1;
      }
    }

    var maxScore = 0;
    var personalityType = 'classic';
    for (var type in scores) {
      if (scores[type] > maxScore) {
        maxScore = scores[type];
        personalityType = type;
      }
    }

    setSelectedPersonality(personalityType);
    setResultCakes(personalityTypes[personalityType].recommendations);
    setShowResults(true);
  };

  // ===== RESET TEST =====
  var resetTest = function() {
    setCurrentQuestion(0);
    setAnswers([]);
    setShowResults(false);
    setSelectedPersonality(null);
    setResultCakes([]);
  };

  // ===== RENDER STARS =====
  var renderStars = function(rating) {
    var stars = '';
    for (var i = 0; i < Math.floor(rating); i++) {
      stars += '⭐';
    }
    if (rating % 1 >= 0.5) {
      stars += '⭐';
    }
    return stars;
  };

  // ===== HANDLE ADD TO CART =====
  var handleAddToCart = function(cake) {
    alert('🍰 "' + cake.name + '" added to cart!');
  };

  // ===== PROGRESS =====
  var progress = ((currentQuestion + 1) / questions.length) * 100;

  // ===== MAIN RENDER =====
  return (
    <div style={{
      maxWidth: '900px',
      margin: '0 auto',
      padding: '30px 20px',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fff5f7 0%, #ffffff 50%, #fce4ec 100%)'
    }}>

      {/* ===== HERO SECTION ===== */}
      <div style={{
        textAlign: 'center',
        padding: '30px 20px',
        background: 'linear-gradient(135deg, #d81b60 0%, #ad1457 100%)',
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
          opacity: 0.1
        }}>🧠</div>
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '-30px',
          fontSize: '120px',
          opacity: 0.1
        }}>🎂</div>
        
        <h1 style={{
          fontSize: '38px',
          color: '#ffffff',
          fontWeight: 'bold',
          marginBottom: '10px',
          position: 'relative',
          zIndex: 1
        }}>
          🧠 Cake Personality Test
        </h1>
        <p style={{
          fontSize: '16px',
          color: 'rgba(255,255,255,0.9)',
          maxWidth: '500px',
          margin: '0 auto',
          position: 'relative',
          zIndex: 1
        }}>
          Answer 8 fun questions and discover your perfect cake personality!
        </p>
      </div>

      {/* ===== TEST CONTAINER ===== */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '20px',
        padding: '35px',
        border: '1px solid #fce4ec',
        boxShadow: '0 4px 30px rgba(216, 27, 96, 0.06)',
        minHeight: '450px'
      }}>

        {!showResults ? (
          // ===== QUESTIONS VIEW =====
          <>
            {/* Progress Bar */}
            <div style={{ marginBottom: '25px' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '8px'
              }}>
                <span style={{
                  fontSize: '14px',
                  color: '#5d3a4a',
                  fontWeight: '600'
                }}>
                  Question {currentQuestion + 1} of {questions.length}
                </span>
                <span style={{
                  fontSize: '14px',
                  color: '#d81b60',
                  fontWeight: '600'
                }}>
                  {Math.round(progress)}%
                </span>
              </div>
              <div style={{
                width: '100%',
                height: '6px',
                backgroundColor: '#fce4ec',
                borderRadius: '3px',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: progress + '%',
                  height: '100%',
                  backgroundColor: '#d81b60',
                  borderRadius: '3px',
                  transition: 'width 0.5s ease'
                }} />
              </div>
            </div>

            {/* Question */}
            <div style={{ marginBottom: '30px' }}>
              <h3 style={{
                fontSize: '22px',
                color: '#4a1a2a',
                fontWeight: 'bold',
                marginBottom: '5px'
              }}>
                {questions[currentQuestion].question}
              </h3>
              <p style={{
                fontSize: '14px',
                color: '#5d3a4a'
              }}>
                Choose the option that best describes you
              </p>
            </div>

            {/* Options */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}>
              {questions[currentQuestion].options.map(function(option, index) {
                return (
                  <button
                    key={index}
                    onClick={function() { handleSelectOption(option.value); }}
                    style={{
                      padding: '16px 20px',
                      backgroundColor: '#fdf2f5',
                      border: '1px solid #fce4ec',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      fontSize: '15px',
                      color: '#4a1a2a',
                      transition: 'all 0.3s ease',
                      textAlign: 'left',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px'
                    }}
                    onMouseEnter={function(e) {
                      e.target.style.backgroundColor = '#fce4ec';
                      e.target.style.borderColor = '#d81b60';
                      e.target.style.transform = 'translateX(8px)';
                    }}
                    onMouseLeave={function(e) {
                      e.target.style.backgroundColor = '#fdf2f5';
                      e.target.style.borderColor = '#fce4ec';
                      e.target.style.transform = 'translateX(0)';
                    }}
                  >
                    <span style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      backgroundColor: '#d81b60',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '13px',
                      fontWeight: 'bold',
                      flexShrink: 0
                    }}>
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span>{option.text}</span>
                  </button>
                );
              })}
            </div>

            {/* Question Progress Dots */}
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '8px',
              marginTop: '30px'
            }}>
              {questions.map(function(_, index) {
                return (
                  <div
                    key={index}
                    style={{
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      backgroundColor: index <= currentQuestion ? '#d81b60' : '#fce4ec',
                      transition: 'all 0.3s ease'
                    }}
                  />
                );
              })}
            </div>
          </>
        ) : (
          // ===== RESULTS VIEW =====
          <>
            {selectedPersonality && personalityTypes[selectedPersonality] && (
              <>
                {/* Personality Result */}
                <div style={{
                  textAlign: 'center',
                  padding: '20px',
                  backgroundColor: personalityTypes[selectedPersonality].bgColor,
                  borderRadius: '16px',
                  border: '2px solid ' + personalityTypes[selectedPersonality].color,
                  marginBottom: '25px'
                }}>
                  <div style={{ fontSize: '48px' }}>
                    {personalityTypes[selectedPersonality].name.split(' ').pop()}
                  </div>
                  <h2 style={{
                    fontSize: '28px',
                    color: '#4a1a2a',
                    fontWeight: 'bold',
                    marginTop: '5px'
                  }}>
                    {personalityTypes[selectedPersonality].name}
                  </h2>
                  <p style={{
                    fontSize: '16px',
                    color: '#5d3a4a',
                    maxWidth: '500px',
                    margin: '10px auto 0'
                  }}>
                    {personalityTypes[selectedPersonality].description}
                  </p>
                </div>

                {/* Recommendations */}
                <h3 style={{
                  fontSize: '20px',
                  color: '#4a1a2a',
                  fontWeight: 'bold',
                  marginBottom: '15px'
                }}>
                  🎂 Recommended Cakes For You
                </h3>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                  gap: '15px',
                  marginBottom: '20px'
                }}>
                  {resultCakes.map(function(cake) {
                    return (
                      <div
                        key={cake.id}
                        style={{
                          backgroundColor: '#fdf2f5',
                          borderRadius: '12px',
                          overflow: 'hidden',
                          border: '1px solid #fce4ec',
                          transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={function(e) {
                          e.currentTarget.style.transform = 'translateY(-5px)';
                          e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.08)';
                        }}
                        onMouseLeave={function(e) {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = 'none';
                        }}
                      >
                        <img
                          src={cake.image}
                          alt={cake.name}
                          style={{
                            width: '100%',
                            height: '150px',
                            objectFit: 'cover'
                          }}
                          onError={function(e) {
                            e.target.onerror = null;
                            e.target.src = 'https://via.placeholder.com/400x200/fdf2f5/d81b60?text=🎂+Cake';
                          }}
                        />
                        <div style={{ padding: '15px' }}>
                          <h4 style={{
                            fontSize: '15px',
                            color: '#4a1a2a',
                            fontWeight: 'bold',
                            marginBottom: '5px'
                          }}>
                            {cake.name}
                          </h4>
                          <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                          }}>
                            <span style={{
                              fontSize: '16px',
                              fontWeight: 'bold',
                              color: '#d81b60'
                            }}>
                              Rs. {cake.price}
                            </span>
                            <button
                              onClick={function() { handleAddToCart(cake); }}
                              style={{
                                padding: '6px 14px',
                                backgroundColor: '#d81b60',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '15px',
                                fontSize: '12px',
                                fontWeight: '600',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease'
                              }}
                              onMouseEnter={function(e) {
                                e.target.style.backgroundColor = '#ad1457';
                                e.target.style.transform = 'scale(1.05)';
                              }}
                              onMouseLeave={function(e) {
                                e.target.style.backgroundColor = '#d81b60';
                                e.target.style.transform = 'scale(1)';
                              }}
                            >
                              🛒 Add
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Action Buttons */}
                <div style={{
                  display: 'flex',
                  gap: '15px',
                  flexWrap: 'wrap',
                  justifyContent: 'center'
                }}>
                  <button
                    onClick={resetTest}
                    style={{
                      padding: '12px 30px',
                      backgroundColor: '#fdf2f5',
                      color: '#4a1a2a',
                      border: '1px solid #fce4ec',
                      borderRadius: '25px',
                      fontSize: '15px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={function(e) {
                      e.target.style.backgroundColor = '#fce4ec';
                    }}
                    onMouseLeave={function(e) {
                      e.target.style.backgroundColor = '#fdf2f5';
                    }}
                  >
                    🔄 Retake Test
                  </button>
                  <button
                    onClick={function() { navigate('/products'); }}
                    style={{
                      padding: '12px 30px',
                      backgroundColor: '#d81b60',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '25px',
                      fontSize: '15px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      boxShadow: '0 4px 15px rgba(216, 27, 96, 0.3)'
                    }}
                    onMouseEnter={function(e) {
                      e.target.style.backgroundColor = '#ad1457';
                      e.target.style.transform = 'scale(1.05)';
                    }}
                    onMouseLeave={function(e) {
                      e.target.style.backgroundColor = '#d81b60';
                      e.target.style.transform = 'scale(1)';
                    }}
                  >
                    🎂 Browse All Cakes
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </div>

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
          <div style={{ fontSize: '28px' }}>🧠</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>AI Powered</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Smart recommendations</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>🎯</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Personalized</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Tailored just for you</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>💕</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>100% Free</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>No hidden charges</div>
        </div>
        <div>
          <div style={{ fontSize: '28px' }}>🌟</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>Fun & Easy</div>
          <div style={{ fontSize: '11px', color: '#5d3a4a' }}>Only 8 questions</div>
        </div>
      </div>

    </div>
  );
}

export default PersonalityTest;