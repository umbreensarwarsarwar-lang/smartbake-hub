function Contact() {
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
          📞 Contact Us
        </h1>
        <p style={{
          fontSize: '18px',
          color: '#8A6D5A'
        }}>
          We'd love to hear from you!
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '30px',
        maxWidth: '800px',
        margin: '0 auto'
      }}>
        <div style={{
          backgroundColor: '#ffffff',
          padding: '30px',
          borderRadius: '16px',
          textAlign: 'center',
          boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
          border: '1px solid rgba(212,163,115,0.15)'
        }}>
          <div style={{ fontSize: '40px' }}>📍</div>
          <h3 style={{ color: '#3E1F0B' }}>Address</h3>
          <p style={{ color: '#8A6D5A', fontSize: '14px' }}>
            Mandi Bahauddin,<br />Punjab, Pakistan
          </p>
        </div>

        <div style={{
          backgroundColor: '#ffffff',
          padding: '30px',
          borderRadius: '16px',
          textAlign: 'center',
          boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
          border: '1px solid rgba(212,163,115,0.15)'
        }}>
          <div style={{ fontSize: '40px' }}>📧</div>
          <h3 style={{ color: '#3E1F0B' }}>Email</h3>
          <p style={{ color: '#8A6D5A', fontSize: '14px' }}>
            info@smartbakehub.com<br />
            support@smartbakehub.com
          </p>
        </div>

        <div style={{
          backgroundColor: '#ffffff',
          padding: '30px',
          borderRadius: '16px',
          textAlign: 'center',
          boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
          border: '1px solid rgba(212,163,115,0.15)'
        }}>
          <div style={{ fontSize: '40px' }}>📱</div>
          <h3 style={{ color: '#3E1F0B' }}>Phone</h3>
          <p style={{ color: '#8A6D5A', fontSize: '14px' }}>
            +92-XXX-XXXXXXX<br />
            +92-XXX-XXXXXXX
          </p>
        </div>
      </div>
    </div>
  );
}

export default Contact;