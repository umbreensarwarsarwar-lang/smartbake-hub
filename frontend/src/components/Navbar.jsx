import { Link, useLocation } from 'react-router-dom';

function Navbar() {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path;
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Cakes', path: '/all-cakes' },
    { name: 'Custom Cakes', path: '/customize' },
    { name: 'Desserts', path: '/desserts' },
    { name: 'Combos', path: '/combos' },
    { name: 'Occasions', path: '/occasions' },
    { name: 'Gifts', path: '/gifts' },
    { name: 'About Us', path: '/about' },
    { name: 'Contact Us', path: '/contact' },
  ];

  return (
    <nav style={{
      backgroundColor: '#ffffff',
      padding: '14px 40px',
      boxShadow: '0 2px 20px rgba(0, 0, 0, 0.05)',
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      borderBottom: '2px solid #fce4ec'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '15px'
      }}>
        {/* Logo */}
        {/* Logo - Professional */}
{/* Logo */}
<Link to="/" style={{
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  textDecoration: 'none'
}}>
  <span style={{
    fontSize: '32px',
    lineHeight: 1
  }}>
    🧁
  </span>
  <span style={{
    color: '#d81b60',
    fontSize: '24px',
    fontWeight: 'bold',
    letterSpacing: '-0.5px'
  }}>
    Smart<span style={{ color: '#4a1a2a' }}>Bake</span>
  </span>
</Link>

        {/* Navigation Links */}
        <div style={{
          display: 'flex',
          gap: '6px',
          flexWrap: 'wrap',
          alignItems: 'center'
        }}>
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              style={{
                color: isActive(link.path) ? '#ffffff' : '#4a1a2a',
                padding: '8px 18px',
                borderRadius: '25px',
                textDecoration: 'none',
                fontWeight: isActive(link.path) ? '600' : '500',
                backgroundColor: isActive(link.path) ? '#d81b60' : 'transparent',
                transition: 'all 0.3s ease',
                fontSize: '14px',
                whiteSpace: 'nowrap'
              }}
              onMouseEnter={(e) => {
                if (!isActive(link.path)) {
                  e.target.style.backgroundColor = '#fce4ec';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive(link.path)) {
                  e.target.style.backgroundColor = 'transparent';
                }
              }}
            >
              {link.name}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;