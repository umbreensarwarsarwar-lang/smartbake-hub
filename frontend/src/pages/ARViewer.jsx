// frontend/src/pages/ARViewer.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './ARViewer.css';

const ARViewer = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCake, setSelectedCake] = useState(null);
  const [arMode, setArMode] = useState('preview');

  // ===== 🎂 CAKE DATA - USING YOUR LOCAL IMAGES =====
  const cakes = [
    // ===== CAKES =====
    {
      id: 1,
      name: 'Chocolate Truffle Cake',
      price: 'Rs. 2,450',
      image: '/images/cakes/birthday-chocolate.jpg',
      thumbnail: '/images/cakes/birthday-chocolate.jpg',
      bgImage: '/images/cakes/birthday-chocolate.jpg',
      description: 'Rich and creamy chocolate truffle cake',
      category: 'Cakes',
      emoji: '🍫'
    },
    {
      id: 2,
      name: 'Strawberry Cake',
      price: 'Rs. 2,000',
      image: '/images/cakes/birthday-strawberry.jpg',
      thumbnail: '/images/cakes/birthday-strawberry.jpg',
      bgImage: '/images/cakes/birthday-strawberry.jpg',
      description: 'Fresh strawberry cake with cream',
      category: 'Cakes',
      emoji: '🍓'
    },
    {
      id: 3,
      name: 'Vanilla Cake',
      price: 'Rs. 1,800',
      image: '/images/cakes/birthday-vanilla.jpg',
      thumbnail: '/images/cakes/birthday-vanilla.jpg',
      bgImage: '/images/cakes/birthday-vanilla.jpg',
      description: 'Classic vanilla cake with buttercream',
      category: 'Cakes',
      emoji: '🍰'
    },
    {
      id: 4,
      name: 'Butterscotch Cake',
      price: 'Rs. 1,850',
      image: '/images/cakes/birthday-caramel.jpg',
      thumbnail: '/images/cakes/birthday-caramel.jpg',
      bgImage: '/images/cakes/birthday-caramel.jpg',
      description: 'Butterscotch with crunchy nuts',
      category: 'Cakes',
      emoji: '🍯'
    },
    {
      id: 5,
      name: 'Rainbow Cake',
      price: 'Rs. 2,200',
      image: '/images/cakes/birthday-rainbow.jpg',
      thumbnail: '/images/cakes/birthday-rainbow.jpg',
      bgImage: '/images/cakes/birthday-rainbow.jpg',
      description: 'Colorful rainbow layered cake',
      category: 'Cakes',
      emoji: '🌈'
    },
    {
      id: 6,
      name: 'Mango Cake',
      price: 'Rs. 2,100',
      image: '/images/cakes/birthday-mango.jpg',
      thumbnail: '/images/cakes/birthday-mango.jpg',
      bgImage: '/images/cakes/birthday-mango.jpg',
      description: 'Tropical mango flavored cake',
      category: 'Cakes',
      emoji: '🥭'
    },
    {
      id: 7,
      name: 'Fruit Cake',
      price: 'Rs. 2,150',
      image: '/images/cakes/birthday-fruit.jpg',
      thumbnail: '/images/cakes/birthday-fruit.jpg',
      bgImage: '/images/cakes/birthday-fruit.jpg',
      description: 'Fresh fruit cake with cream',
      category: 'Cakes',
      emoji: '🍒'
    },
    {
      id: 8,
      name: 'Cookie Cake',
      price: 'Rs. 1,950',
      image: '/images/cakes/birthday-cookies.jpg',
      thumbnail: '/images/cakes/birthday-cookies.jpg',
      bgImage: '/images/cakes/birthday-cookies.jpg',
      description: 'Cookie flavored cake',
      category: 'Cakes',
      emoji: '🍪'
    },
    // ===== ANNIVERSARY =====
    {
      id: 9,
      name: 'Anniversary Cake',
      price: 'Rs. 2,300',
      image: '/images/cakes/anniversary-cake.png',
      thumbnail: '/images/cakes/anniversary-cake.png',
      bgImage: '/images/cakes/anniversary-cake.png',
      description: 'Beautiful anniversary cake',
      category: 'Anniversary',
      emoji: '💝'
    },
    {
      id: 10,
      name: 'Fruit Anniversary',
      price: 'Rs. 2,400',
      image: '/images/cakes/anniversary-fruit.jpg',
      thumbnail: '/images/cakes/anniversary-fruit.jpg',
      bgImage: '/images/cakes/anniversary-fruit.jpg',
      description: 'Fruit cake for anniversary',
      category: 'Anniversary',
      emoji: '🍒'
    },
    {
      id: 11,
      name: 'Red Anniversary',
      price: 'Rs. 2,500',
      image: '/images/cakes/anniversary-red.png',
      thumbnail: '/images/cakes/anniversary-red.png',
      bgImage: '/images/cakes/anniversary-red.png',
      description: 'Elegant red anniversary cake',
      category: 'Anniversary',
      emoji: '❤️'
    },
    {
      id: 12,
      name: 'Strawberry Anniversary',
      price: 'Rs. 2,450',
      image: '/images/cakes/anniversary-strawberry.jpg',
      thumbnail: '/images/cakes/anniversary-strawberry.jpg',
      bgImage: '/images/cakes/anniversary-strawberry.jpg',
      description: 'Strawberry anniversary cake',
      category: 'Anniversary',
      emoji: '🍓'
    },
    {
      id: 13,
      name: 'Vanilla Anniversary',
      price: 'Rs. 2,250',
      image: '/images/cakes/anniversary-vanilla.png',
      thumbnail: '/images/cakes/anniversary-vanilla.png',
      bgImage: '/images/cakes/anniversary-vanilla.png',
      description: 'Classic vanilla anniversary cake',
      category: 'Anniversary',
      emoji: '🍰'
    },
    {
      id: 14,
      name: 'Red Velvet Anniversary',
      price: 'Rs. 2,600',
      image: '/images/cakes/anniversary-velvet.jpg',
      thumbnail: '/images/cakes/anniversary-velvet.jpg',
      bgImage: '/images/cakes/anniversary-velvet.jpg',
      description: 'Red velvet anniversary cake',
      category: 'Anniversary',
      emoji: '🧁'
    },
    // ===== CHEESECAKES =====
    {
      id: 15,
      name: 'Blueberry Cheesecake',
      price: 'Rs. 2,600',
      image: '/images/cakes/blueberry-cheesecake.jpg',
      thumbnail: '/images/cakes/blueberry-cheesecake.jpg',
      bgImage: '/images/cakes/blueberry-cheesecake.jpg',
      description: 'Creamy blueberry cheesecake',
      category: 'Cheesecakes',
      emoji: '🫐'
    },
    {
      id: 16,
      name: 'Blueberry Cake',
      price: 'Rs. 2,200',
      image: '/images/cakes/blueberry-cake.jpg',
      thumbnail: '/images/cakes/blueberry-cake.jpg',
      bgImage: '/images/cakes/blueberry-cake.jpg',
      description: 'Fresh blueberry cake',
      category: 'Cheesecakes',
      emoji: '🫐'
    }
  ];

  // Get cake from location state
  useEffect(() => {
    if (location.state?.cake) {
      const foundCake = cakes.find(c => c.id === location.state.cake.id);
      setSelectedCake(foundCake || cakes[0]);
    } else {
      setSelectedCake(cakes[0]);
    }
  }, [location.state]);

  // ===== 🔥 FIXED: Start Camera with NORMAL orientation =====
  const startCamera = async () => {
    try {
      setIsLoading(true);
      setError(null);

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Your browser does not support camera access.');
      }

      const constraints = {
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 }
        },
        audio: false
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play()
            .then(() => {
              setIsCameraActive(true);
              setIsLoading(false);
            })
            .catch((err) => {
              setError('Failed to play video stream');
              setIsLoading(false);
            });
        };
      }

    } catch (err) {
      let errorMessage = 'Failed to access camera. ';
      if (err.name === 'NotAllowedError') {
        errorMessage += 'Please allow camera access in browser settings.';
      } else if (err.name === 'NotFoundError') {
        errorMessage += 'No camera found on your device.';
      } else {
        errorMessage += err.message || 'Unknown error occurred.';
      }
      setError(errorMessage);
      setIsLoading(false);
    }
  };

  // Stop Camera
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsCameraActive(false);
    }
  };

  // ===== 🔥 FIXED: Draw Cake on Canvas with Background =====
  const drawCakeOnCanvas = (context, width, height, cake) => {
    return new Promise((resolve) => {
      // Calculate cake position - centered
      const cakeSize = Math.min(width, height) * 0.35;
      const x = (width - cakeSize) / 2;
      const y = (height - cakeSize) / 2 - 10;

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = cake.bgImage || cake.image;

      img.onload = function() {
        try {
          // Draw shadow
          context.shadowColor = 'rgba(0, 0, 0, 0.5)';
          context.shadowBlur = 30;
          context.shadowOffsetX = 0;
          context.shadowOffsetY = 15;

          // White background with rounded corners
          const radius = 20;
          const imgX = x;
          const imgY = y;
          const imgW = cakeSize;
          const imgH = cakeSize * 0.85;

          context.shadowBlur = 25;
          context.shadowColor = 'rgba(0, 0, 0, 0.3)';
          context.fillStyle = '#ffffff';
          context.beginPath();
          context.moveTo(imgX + radius, imgY);
          context.lineTo(imgX + imgW - radius, imgY);
          context.quadraticCurveTo(imgX + imgW, imgY, imgX + imgW, imgY + radius);
          context.lineTo(imgX + imgW, imgY + imgH - radius);
          context.quadraticCurveTo(imgX + imgW, imgY + imgH, imgX + imgW - radius, imgY + imgH);
          context.lineTo(imgX + radius, imgY + imgH);
          context.quadraticCurveTo(imgX, imgY + imgH, imgX, imgY + imgH - radius);
          context.lineTo(imgX, imgY + radius);
          context.quadraticCurveTo(imgX, imgY, imgX + radius, imgY);
          context.closePath();
          context.fill();

          context.shadowBlur = 0;

          // Clip for image
          context.save();
          context.beginPath();
          context.moveTo(imgX + radius, imgY);
          context.lineTo(imgX + imgW - radius, imgY);
          context.quadraticCurveTo(imgX + imgW, imgY, imgX + imgW, imgY + radius);
          context.lineTo(imgX + imgW, imgY + imgH - radius);
          context.quadraticCurveTo(imgX + imgW, imgY + imgH, imgX + imgW - radius, imgY + imgH);
          context.lineTo(imgX + radius, imgY + imgH);
          context.quadraticCurveTo(imgX, imgY + imgH, imgX, imgY + imgH - radius);
          context.lineTo(imgX, imgY + radius);
          context.quadraticCurveTo(imgX, imgY, imgX + radius, imgY);
          context.closePath();
          context.clip();

          // Draw image
          context.drawImage(img, imgX, imgY, imgW, imgH);
          context.restore();

          // Border
          context.strokeStyle = 'rgba(255, 255, 255, 0.4)';
          context.lineWidth = 2;
          context.beginPath();
          context.moveTo(imgX + radius, imgY);
          context.lineTo(imgX + imgW - radius, imgY);
          context.quadraticCurveTo(imgX + imgW, imgY, imgX + imgW, imgY + radius);
          context.lineTo(imgX + imgW, imgY + imgH - radius);
          context.quadraticCurveTo(imgX + imgW, imgY + imgH, imgX + imgW - radius, imgY + imgH);
          context.lineTo(imgX + radius, imgY + imgH);
          context.quadraticCurveTo(imgX, imgY + imgH, imgX, imgY + imgH - radius);
          context.lineTo(imgX, imgY + radius);
          context.quadraticCurveTo(imgX, imgY, imgX + radius, imgY);
          context.closePath();
          context.stroke();

          // Glow effect
          const glowGradient = context.createRadialGradient(
            width/2, height/2 - 10, 0,
            width/2, height/2 - 10, cakeSize * 0.7
          );
          glowGradient.addColorStop(0, 'rgba(255, 215, 0, 0.08)');
          glowGradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
          context.fillStyle = glowGradient;
          context.fillRect(0, 0, width, height);

          // Dark overlay for text
          context.fillStyle = 'rgba(0, 0, 0, 0.6)';
          context.shadowColor = 'rgba(0, 0, 0, 0.8)';
          context.shadowBlur = 15;
          context.fillRect(imgX, imgY + imgH - 48, imgW, 48);
          context.shadowBlur = 0;

          // Cake name
          context.fillStyle = '#ffffff';
          context.font = 'bold 17px Arial, sans-serif';
          context.textAlign = 'center';
          context.shadowColor = 'rgba(0, 0, 0, 0.8)';
          context.shadowBlur = 10;
          context.fillText(cake.name, width/2, imgY + imgH - 24);
          
          // Cake price
          context.fillStyle = '#ffd700';
          context.font = 'bold 15px Arial, sans-serif';
          context.fillText(cake.price, width/2, imgY + imgH - 4);
          context.shadowBlur = 0;

          // AR Badge
          context.shadowBlur = 0;
          context.fillStyle = 'rgba(255, 215, 0, 0.2)';
          context.beginPath();
          context.arc(35, 35, 28, 0, Math.PI * 2);
          context.fill();
          
          context.fillStyle = '#ffd700';
          context.font = '20px Arial';
          context.textAlign = 'center';
          context.fillText('🔮', 35, 43);

          resolve(true);
        } catch (err) {
          console.error('Error drawing cake:', err);
          drawFallbackCake(context, width, height, cake);
          resolve(false);
        }
      };

      img.onerror = function() {
        console.error('Failed to load image:', img.src);
        drawFallbackCake(context, width, height, cake);
        resolve(false);
      };
    });
  };

  // ===== FALLBACK: Draw colored cake =====
  const drawFallbackCake = (context, width, height, cake) => {
    const cakeSize = Math.min(width, height) * 0.3;
    const x = (width - cakeSize) / 2;
    const y = (height - cakeSize) / 2 - 10;

    const gradient = context.createRadialGradient(
      x + cakeSize/3, y + cakeSize/3, 0,
      x + cakeSize/2, y + cakeSize/2, cakeSize/2
    );
    gradient.addColorStop(0, '#d81b60');
    gradient.addColorStop(0.7, '#ad1457');
    gradient.addColorStop(1, '#880e4f');

    context.shadowColor = 'rgba(0, 0, 0, 0.4)';
    context.shadowBlur = 25;
    context.shadowOffsetX = 0;
    context.shadowOffsetY = 10;

    context.beginPath();
    context.ellipse(x + cakeSize/2, y + cakeSize/2, cakeSize/2, cakeSize/2, 0, 0, Math.PI * 2);
    context.fillStyle = gradient;
    context.fill();
    context.shadowBlur = 0;

    context.font = '45px Arial';
    context.textAlign = 'center';
    context.fillStyle = '#ffffff';
    context.shadowColor = 'rgba(0, 0, 0, 0.5)';
    context.shadowBlur = 10;
    context.fillText(cake.emoji || '🎂', width/2, height/2 + 10);
    context.shadowBlur = 0;

    context.fillStyle = '#ffffff';
    context.font = 'bold 15px Arial';
    context.textAlign = 'center';
    context.fillText(cake.name, width/2, y + cakeSize + 45);
    context.fillStyle = '#ffd700';
    context.font = 'bold 13px Arial';
    context.fillText(cake.price, width/2, y + cakeSize + 65);
  };

  // ===== 🔥 FIXED: CAPTURE WITH BACKGROUND =====
  const captureAR = async () => {
    if (!videoRef.current || !canvasRef.current) {
      alert('Please wait for camera to load');
      return;
    }

    if (!selectedCake) {
      alert('Please select a cake first');
      return;
    }

    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      // Set canvas size
      canvas.width = 640;
      canvas.height = 480;

      // ✅ Draw camera feed as background
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      // ✅ Subtle overlay for better visibility
      context.fillStyle = 'rgba(0, 0, 0, 0.15)';
      context.fillRect(0, 0, canvas.width, canvas.height);

      // ✅ Draw cake on top
      await drawCakeOnCanvas(context, canvas.width, canvas.height, selectedCake);

      // ✅ Watermark
      context.shadowBlur = 0;
      context.fillStyle = 'rgba(255, 255, 255, 0.2)';
      context.font = '11px Arial';
      context.textAlign = 'right';
      context.fillText('🔮 SmartBake AR', canvas.width - 15, canvas.height - 15);

      // ✅ Timestamp
      const now = new Date();
      const timestamp = now.toLocaleString();
      context.fillStyle = 'rgba(255, 255, 255, 0.15)';
      context.font = '10px Arial';
      context.textAlign = 'left';
      context.fillText(timestamp, 15, canvas.height - 15);

      // Save image
      const imageData = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `AR-${selectedCake.name.replace(/\s/g, '-')}-${Date.now()}.png`;
      link.href = imageData;
      link.click();

      alert('✅ AR image captured and downloaded successfully!');

    } catch (error) {
      console.error('Capture error:', error);
      alert('❌ Failed to capture image. Please try again.');
    }
  };

  // Handle cake selection
  const handleCakeSelect = (cake) => {
    setSelectedCake(cake);
    if (isCameraActive) {
      stopCamera();
      setTimeout(() => startCamera(), 500);
    }
  };

  // Auto-start camera on mount
  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <div className="ar-viewer-container">
      {/* Header */}
      <div className="ar-header">
        <button className="ar-back-btn" onClick={() => navigate(-1)}>
          ← Back
        </button>
        <h1 className="ar-title">🔮 AR Cake Preview</h1>
        <button className="ar-help-btn" onClick={() => alert('📖 Point camera at a flat surface to see cake in real environment')}>
          ?
        </button>
      </div>

      {/* Main Content */}
      <div className="ar-viewer-main">
        <div className="ar-camera-container">
          {/* Loading */}
          {isLoading && (
            <div className="ar-loading">
              <div className="ar-spinner"></div>
              <p>Initializing Camera...</p>
              <p className="ar-loading-sub">Please allow camera access</p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="ar-error">
              <span className="ar-error-icon">⚠️</span>
              <p>{error}</p>
              <button onClick={startCamera} className="ar-retry-btn">
                🔄 Try Again
              </button>
            </div>
          )}

          {/* Video - Normal size */}
          <video
            ref={videoRef}
            className={`ar-video ${isCameraActive ? 'active' : ''}`}
            autoPlay
            playsInline
            muted
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
              backgroundColor: '#1a1a2e'
            }}
          />

          {/* Hidden canvas for capture */}
          <canvas
            ref={canvasRef}
            style={{ display: 'none' }}
          />

          {/* AR Overlay */}
          {isCameraActive && selectedCake && (
            <div className="ar-overlay">
              <div className="ar-crosshair">
                <div className="ar-crosshair-inner"></div>
              </div>
              
              <div className="ar-cake-info-overlay">
                <div className="ar-cake-badge">
                  <span className="ar-cake-emoji">{selectedCake.emoji || '🎂'}</span>
                  <span className="ar-cake-name">{selectedCake.name}</span>
                  <span className="ar-cake-price">{selectedCake.price}</span>
                </div>
              </div>

              <div className="ar-mode-indicator">
                <span className={`ar-mode-badge ${arMode}`}>
                  {arMode === 'preview' ? '📷 Preview Mode' : '📍 Placement Mode'}
                </span>
              </div>
            </div>
          )}

          {/* Controls */}
          <div className="ar-controls">
            <button 
              className="ar-control-btn"
              onClick={() => {
                setArMode(arMode === 'preview' ? 'placement' : 'preview');
                if (arMode === 'preview') {
                  alert('📍 Placement Mode: Point camera at a flat surface');
                }
              }}
            >
              {arMode === 'preview' ? '📍 Place Cake' : '📷 Preview'}
            </button>
            
            <button 
              className="ar-capture-btn"
              onClick={captureAR}
              disabled={!isCameraActive}
            >
              📸 Capture
            </button>

            <button 
              className="ar-control-btn"
              onClick={() => {
                stopCamera();
                setTimeout(() => startCamera(), 500);
              }}
            >
              🔄 Refresh
            </button>
          </div>

          {/* Close button */}
          <button 
            className="ar-close-btn"
            onClick={() => {
              stopCamera();
              navigate(-1);
            }}
          >
            ✕ Close
          </button>
        </div>

        {/* Cake Selection Panel */}
        <div className="ar-cake-panel">
          <h3>🎂 Select Your Cake</h3>
          <div className="ar-cake-list">
            {cakes.map(cake => (
              <div 
                key={cake.id}
                className={`ar-cake-item ${selectedCake?.id === cake.id ? 'active' : ''}`}
                onClick={() => handleCakeSelect(cake)}
              >
                <div className="ar-cake-thumb">
                  <img 
                    src={cake.thumbnail || cake.image} 
                    alt={cake.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      borderRadius: '10px'
                    }}
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentElement.style.backgroundColor = '#d81b60';
                      e.target.parentElement.style.color = '#fff';
                      e.target.parentElement.innerHTML = cake.emoji || '🎂';
                      e.target.parentElement.style.fontSize = '24px';
                      e.target.parentElement.style.display = 'flex';
                      e.target.parentElement.style.alignItems = 'center';
                      e.target.parentElement.style.justifyContent = 'center';
                    }}
                  />
                </div>
                <div className="ar-cake-details">
                  <p className="ar-cake-name">{cake.name}</p>
                  <p className="ar-cake-price">{cake.price}</p>
                  <p className="ar-cake-category">{cake.category}</p>
                </div>
                {selectedCake?.id === cake.id && (
                  <span className="ar-cake-check">✓</span>
                )}
              </div>
            ))}
          </div>

          <button 
            className="ar-order-btn"
            onClick={() => {
              if (selectedCake) {
                alert(`🎉 Added ${selectedCake.name} to cart!`);
                navigate('/cart');
              }
            }}
          >
            🛒 Add to Cart
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="ar-footer">
        <p>💡 For best experience, use Chrome browser and allow camera access</p>
        <div className="ar-footer-actions">
          <button onClick={() => window.open('https://support.google.com/chrome/answer/2693767', '_blank')}>
            Camera Help
          </button>
          <button onClick={() => alert('🔒 Camera is used only for AR preview. No data is stored.')}>
            Privacy
          </button>
        </div>
      </div>
    </div>
  );
};

export default ARViewer;