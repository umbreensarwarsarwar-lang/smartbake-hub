// frontend/src/components/ARPreview.jsx

import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

function ARPreview() {
  const navigate = useNavigate();
  const [isARSupported, setIsARSupported] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCake, setSelectedCake] = useState(null);
  const [showARViewer, setShowARViewer] = useState(false);
  const [arStatus, setArStatus] = useState('idle');
  const [error, setError] = useState(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // ===== AR SUPPORTED CAKES =====
  const arCakes = [
    {
      id: 1,
      name: 'Chocolate Truffle Cake',
      price: 2450,
      image: '/images/cakes/birthday-chocolate.jpg',
      modelUrl: '/models/chocolate-cake.glb',
      description: 'Rich chocolate truffle cake with ganache',
      rating: 4.8,
      arSupported: true
    },
    {
      id: 2,
      name: 'Vanilla Dream Cake',
      price: 1800,
      image: '/images/cakes/birthday-vanilla.jpg',
      modelUrl: '/models/vanilla-cake.glb',
      description: 'Classic vanilla cake with buttercream',
      rating: 4.6,
      arSupported: true
    },
    {
      id: 3,
      name: 'Red Velvet Cake',
      price: 2200,
      image: '/images/cakes/anniversary-velvet.jpg',
      modelUrl: '/models/red-velvet-cake.glb',
      description: 'Red velvet with cream cheese frosting',
      rating: 4.9,
      arSupported: true
    },
    {
      id: 4,
      name: 'Rainbow Cake',
      price: 2600,
      image: '/images/cakes/birthday-rainbow.jpg',
      modelUrl: '/models/rainbow-cake.glb',
      description: 'Colorful rainbow layered cake',
      rating: 4.7,
      arSupported: true
    }
  ];

  // ===== CHECK AR SUPPORT =====
  useEffect(() => {
    checkARSupport();
  }, []);

  const checkARSupport = () => {
    // Check for WebXR support
    if (navigator.xr) {
      navigator.xr.isSessionSupported('immersive-ar')
        .then((supported) => {
          setIsARSupported(supported);
          console.log('🔍 AR Support:', supported);
          setIsLoading(false);
          
          if (!supported) {
            setError('AR is not supported on your device. Please use a compatible device.');
          }
        })
        .catch(() => {
          setIsARSupported(false);
          setIsLoading(false);
          setError('Unable to check AR support. Please use a compatible device.');
        });
    } else {
      // Check for WebXR polyfill or fallback
      setIsARSupported(false);
      setIsLoading(false);
      setError('AR is not supported on this browser. Please use Chrome or Edge on a compatible device.');
    }
  };

  // ===== START AR EXPERIENCE =====
  const startARExperience = (cake) => {
    setSelectedCake(cake);
    setShowARViewer(true);
    setArStatus('starting');
    
    // Simulate AR loading
    setTimeout(() => {
      setArStatus('ready');
    }, 1500);
  };

  // ===== CLOSE AR VIEWER =====
  const closeARViewer = () => {
    setShowARViewer(false);
    setSelectedCake(null);
    setArStatus('idle');
    stopCamera();
  };

  // ===== START CAMERA (Simulated) =====
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      console.error('Camera access denied:', err);
      setError('Camera access is required for AR preview. Please allow camera access.');
    }
  };

  // ===== STOP CAMERA =====
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  // ===== START CAMERA WHEN AR VIEWER OPENS =====
  useEffect(() => {
    if (showARViewer) {
      startCamera();
    }
  }, [showARViewer]);

  // ===== RENDER AR SCENE (Simulated 3D) =====
  const renderARScene = () => {
    if (!canvasRef.current || !videoRef.current) return;
    
    const ctx = canvasRef.current.getContext('2d');
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    // Draw video frame
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Draw AR overlay
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw cake placeholder
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2 - 50;
    
    // Shadow
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 10;
    
    // Cake circle (3D effect)
    const gradient = ctx.createRadialGradient(
      centerX - 30, centerY - 30, 10,
      centerX, centerY, 100
    );
    gradient.addColorStop(0, selectedCake?.color || '#d81b60');
    gradient.addColorStop(0.7, selectedCake?.color || '#ad1457');
    gradient.addColorStop(1, '#4a1a2a');
    
    ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 8;
    
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, 80, 60, 0, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Draw cake image
    if (selectedCake) {
      const img = new Image();
      img.src = selectedCake.image;
      img.onload = () => {
        ctx.drawImage(img, centerX - 50, centerY - 40, 100, 80);
      };
    }
    
    // Decorative lines
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(50, 50, canvas.width - 100, canvas.height - 100);
    ctx.setLineDash([]);
    
    // AR Info text
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 10;
    ctx.fillText('🎂 AR Preview', centerX, 40);
    
    ctx.font = '16px Arial';
    ctx.fillText(selectedCake?.name || 'Cake', centerX, canvas.height - 40);
    
    ctx.shadowBlur = 0;
    
    // AR Status
    ctx.fillStyle = '#4CAF50';
    ctx.font = '14px Arial';
    ctx.fillText('🔴 AR Active', 70, 30);
    
    requestAnimationFrame(renderARScene);
  };

  // ===== START RENDERING =====
  useEffect(() => {
    if (showARViewer && arStatus === 'ready') {
      renderARScene();
    }
  }, [showARViewer, arStatus]);

  // ===== LOADING STATE =====
  if (isLoading) {
    return (
      <div style={{
        padding: '40px 20px',
        textAlign: 'center',
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        border: '1px solid #fce4ec'
      }}>
        <div style={{ fontSize: '48px', marginBottom: '15px' }}>📱</div>
        <h3 style={{ color: '#4a1a2a' }}>Checking AR Support...</h3>
        <p style={{ color: '#5d3a4a' }}>Please wait while we check your device</p>
      </div>
    );
  }

  // ===== ERROR STATE =====
  if (error && !isARSupported) {
    return (
      <div style={{
        padding: '40px 20px',
        textAlign: 'center',
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        border: '1px solid #fce4ec'
      }}>
        <div style={{ fontSize: '48px', marginBottom: '15px' }}>🔴</div>
        <h3 style={{ color: '#4a1a2a' }}>AR Not Available</h3>
        <p style={{ color: '#5d3a4a', marginBottom: '10px' }}>{error}</p>
        <p style={{ fontSize: '13px', color: '#8a6d5a' }}>
          💡 Try using Chrome or Edge on a compatible device
        </p>
      </div>
    );
  }

  // ===== AR VIEWER =====
  if (showARViewer && selectedCake) {
    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: '#000000',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* AR Viewport */}
        <div style={{
          flex: 1,
          position: 'relative',
          overflow: 'hidden'
        }}>
          <video
            ref={videoRef}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: 'scaleX(-1)'
            }}
            autoPlay
            playsInline
            muted
          />
          <canvas
            ref={canvasRef}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none'
            }}
          />
          
          {/* AR Controls */}
          <div style={{
            position: 'absolute',
            bottom: '30px',
            left: 0,
            right: 0,
            padding: '0 20px',
            display: 'flex',
            justifyContent: 'center',
            gap: '12px',
            zIndex: 10
          }}>
            <button
              onClick={closeARViewer}
              style={{
                padding: '12px 30px',
                backgroundColor: 'rgba(255,255,255,0.9)',
                color: '#4a1a2a',
                border: 'none',
                borderRadius: '25px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                backdropFilter: 'blur(10px)',
                boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
              }}
            >
              ✕ Close AR
            </button>
            <button
              onClick={() => {
                alert('📸 AR Preview captured!');
                setArStatus('captured');
                setTimeout(() => setArStatus('ready'), 2000);
              }}
              style={{
                padding: '12px 30px',
                backgroundColor: '#d81b60',
                color: '#fff',
                border: 'none',
                borderRadius: '25px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                boxShadow: '0 4px 20px rgba(216,27,96,0.3)'
              }}
            >
              📸 Capture
            </button>
          </div>

          {/* AR Status */}
          <div style={{
            position: 'absolute',
            top: '20px',
            left: '20px',
            backgroundColor: 'rgba(0,0,0,0.7)',
            padding: '8px 16px',
            borderRadius: '12px',
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span style={{
              display: 'inline-block',
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              backgroundColor: arStatus === 'ready' ? '#4CAF50' : '#FF9800',
              animation: arStatus === 'ready' ? 'pulse 1.5s infinite' : 'none'
            }} />
            <span style={{ color: '#fff', fontSize: '12px' }}>
              {arStatus === 'ready' ? 'AR Ready' : 'Loading...'}
            </span>
          </div>

          {/* Cake Name */}
          <div style={{
            position: 'absolute',
            bottom: '100px',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'rgba(0,0,0,0.7)',
            padding: '10px 20px',
            borderRadius: '12px',
            zIndex: 10,
            textAlign: 'center'
          }}>
            <div style={{ color: '#fff', fontSize: '18px', fontWeight: 'bold' }}>
              {selectedCake.name}
            </div>
            <div style={{ color: '#d81b60', fontSize: '14px' }}>
              Rs. {selectedCake.price}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ===== MAIN AR PREVIEW CARD =====
  return (
    <div style={{
      backgroundColor: '#ffffff',
      borderRadius: '16px',
      padding: '25px',
      border: '1px solid #fce4ec',
      boxShadow: '0 4px 20px rgba(216, 27, 96, 0.06)'
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '15px'
      }}>
        <div>
          <h3 style={{
            fontSize: '20px',
            color: '#4a1a2a',
            fontWeight: 'bold'
          }}>
            📱 AR Preview
          </h3>
          <p style={{
            fontSize: '13px',
            color: '#5d3a4a'
          }}>
            See cakes in your space with AR
          </p>
        </div>
        <span style={{
          padding: '4px 12px',
          backgroundColor: isARSupported ? '#e8f5e9' : '#ffebee',
          color: isARSupported ? '#2e7d32' : '#c62828',
          borderRadius: '12px',
          fontSize: '11px',
          fontWeight: '600'
        }}>
          {isARSupported ? '✅ AR Ready' : '⚠️ Not Supported'}
        </span>
      </div>

      {/* AR Cakes Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
        gap: '15px'
      }}>
        {arCakes.map(cake => (
          <div
            key={cake.id}
            style={{
              backgroundColor: '#fdf2f5',
              borderRadius: '12px',
              overflow: 'hidden',
              border: '1px solid #fce4ec',
              transition: 'all 0.3s ease',
              cursor: isARSupported ? 'pointer' : 'default',
              opacity: isARSupported ? 1 : 0.6
            }}
            onMouseEnter={(e) => {
              if (isARSupported) {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 8px 25px rgba(216,27,96,0.1)';
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
            onClick={() => {
              if (isARSupported) {
                startARExperience(cake);
              } else {
                alert('⚠️ AR is not supported on this device.');
              }
            }}
          >
            <div style={{
              position: 'relative',
              height: '140px',
              overflow: 'hidden',
              backgroundColor: '#fdf2f5'
            }}>
              <img
                src={cake.image}
                alt={cake.name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://via.placeholder.com/300x140/fdf2f5/d81b60?text=🎂';
                }}
              />
              {isARSupported && (
                <div style={{
                  position: 'absolute',
                  top: '8px',
                  right: '8px',
                  backgroundColor: 'rgba(216,27,96,0.9)',
                  padding: '4px 10px',
                  borderRadius: '12px',
                  fontSize: '10px',
                  color: '#fff',
                  fontWeight: '600'
                }}>
                  📱 AR
                </div>
              )}
            </div>

            <div style={{ padding: '12px' }}>
              <div style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#4a1a2a',
                marginBottom: '2px'
              }}>
                {cake.name}
              </div>
              <div style={{
                fontSize: '12px',
                color: '#5d3a4a',
                marginBottom: '4px'
              }}>
                {cake.description}
              </div>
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
                <span style={{
                  fontSize: '12px',
                  color: '#FFD700'
                }}>
                  ⭐ {cake.rating}
                </span>
              </div>
              {isARSupported && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    startARExperience(cake);
                  }}
                  style={{
                    marginTop: '8px',
                    padding: '6px 14px',
                    backgroundColor: '#d81b60',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    width: '100%',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = '#ad1457';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = '#d81b60';
                  }}
                >
                  🎯 View in AR
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* AR Info */}
      <div style={{
        marginTop: '15px',
        padding: '15px',
        backgroundColor: '#fdf2f5',
        borderRadius: '12px',
        border: '1px solid #fce4ec'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap'
        }}>
          <span style={{ fontSize: '24px' }}>📱</span>
          <div>
            <div style={{ fontSize: '13px', fontWeight: '600', color: '#4a1a2a' }}>
              How it works
            </div>
            <div style={{ fontSize: '12px', color: '#5d3a4a' }}>
              1. Select a cake • 2. Point camera at a flat surface • 3. See the cake in 3D
            </div>
          </div>
        </div>
      </div>

      {/* Animation */}
      <style>{`
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.4; }
          100% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}

export default ARPreview;