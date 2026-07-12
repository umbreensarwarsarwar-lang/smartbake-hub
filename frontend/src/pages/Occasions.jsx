function Occasions() {
  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '60px 20px',
      minHeight: '60vh',
      textAlign: 'center',
      background: 'linear-gradient(135deg, #fdf6f0 0%, #f8e8d8 100%)'
    }}>
      <h1 style={{
        fontSize: '42px',
        color: '#3E1F0B',
        marginBottom: '10px'
      }}>
        🎉 Occasions
      </h1>
      <p style={{
        fontSize: '18px',
        color: '#8A6D5A',
        marginBottom: '20px'
      }}>
        Find the perfect cake for every celebration!
      </p>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        maxWidth: '800px',
        margin: '0 auto'
      }}>
        {[
          { icon: '🎂', name: 'Birthday' },
          { icon: '💍', name: 'Wedding' },
          { icon: '💕', name: 'Anniversary' },
          { icon: '🎓', name: 'Graduation' },
          { icon: '🤰', name: 'Baby Shower' },
          { icon: '🎄', name: 'Christmas' },
        ].map((item, i) => (
          <div key={i} style={{
            backgroundColor: '#ffffff',
            padding: '25px',
            borderRadius: '16px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
            border: '1px solid rgba(212,163,115,0.15)',
            cursor: 'pointer'
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div style={{ fontSize: '40px' }}>{item.icon}</div>
            <h3 style={{ color: '#3E1F0B', fontSize: '16px' }}>{item.name}</h3>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Occasions;