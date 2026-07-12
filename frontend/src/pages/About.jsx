function About() {
  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '60px 20px',
      minHeight: '60vh',
      background: 'linear-gradient(135deg, #fdf6f0 0%, #f8e8d8 100%)'
    }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{
          fontSize: '42px',
          color: '#3E1F0B',
          marginBottom: '10px'
        }}>
          🏠 About SmartBake Hub
        </h1>
        <p style={{
          fontSize: '18px',
          color: '#8A6D5A',
          maxWidth: '600px',
          margin: '0 auto'
        }}>
          AI-Powered Bakery Management System
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '30px',
        maxWidth: '1000px',
        margin: '0 auto'
      }}>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '30px',
          borderRadius: '16px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
          border: '1px solid rgba(212,163,115,0.15)'
        }}>
          <div style={{ fontSize: '40px' }}>🎯</div>
          <h3 style={{ color: '#3E1F0B', fontSize: '20px' }}>Our Mission</h3>
          <p style={{ color: '#8A6D5A', fontSize: '14px', lineHeight: '1.6' }}>
            To revolutionize the bakery industry with AI-powered technology, making every celebration special with personalized cakes.
          </p>
        </div>

        <div style={{
          backgroundColor: '#ffffff',
          padding: '30px',
          borderRadius: '16px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
          border: '1px solid rgba(212,163,115,0.15)'
        }}>
          <div style={{ fontSize: '40px' }}>💡</div>
          <h3 style={{ color: '#3E1F0B', fontSize: '20px' }}>Our Vision</h3>
          <p style={{ color: '#8A6D5A', fontSize: '14px', lineHeight: '1.6' }}>
            To be the leading AI-powered bakery platform in Pakistan, known for innovation, quality, and customer satisfaction.
          </p>
        </div>

        <div style={{
          backgroundColor: '#ffffff',
          padding: '30px',
          borderRadius: '16px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
          border: '1px solid rgba(212,163,115,0.15)'
        }}>
          <div style={{ fontSize: '40px' }}>❤️</div>
          <h3 style={{ color: '#3E1F0B', fontSize: '20px' }}>Our Values</h3>
          <p style={{ color: '#8A6D5A', fontSize: '14px', lineHeight: '1.6' }}>
            Quality, Innovation, Customer Care, Freshness, and Excellence in every cake we create.
          </p>
        </div>
      </div>
    </div>
  );
}

export default About;