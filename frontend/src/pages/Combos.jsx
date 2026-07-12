function Combos() {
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
        🎁 Combos
      </h1>
      <p style={{
        fontSize: '18px',
        color: '#8A6D5A',
        marginBottom: '20px'
      }}>
        Special combo deals for every occasion!
      </p>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '20px',
        maxWidth: '900px',
        margin: '0 auto'
      }}>
        {[
          { icon: '🎂', title: 'Birthday Combo', desc: 'Cake + Candles + Balloons' },
          { icon: '💍', title: 'Wedding Combo', desc: 'Cake + Flowers + Decor' },
          { icon: '💕', title: 'Anniversary Combo', desc: 'Cake + Chocolates + Roses' },
          { icon: '🎈', title: 'Party Combo', desc: 'Cupcakes + Party Hats + Treats' },
        ].map((item, i) => (
          <div key={i} style={{
            backgroundColor: '#ffffff',
            padding: '25px',
            borderRadius: '16px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
            border: '1px solid rgba(212,163,115,0.15)'
          }}>
            <div style={{ fontSize: '48px' }}>{item.icon}</div>
            <h3 style={{ color: '#3E1F0B', fontSize: '18px' }}>{item.title}</h3>
            <p style={{ color: '#8A6D5A', fontSize: '14px' }}>{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Combos;