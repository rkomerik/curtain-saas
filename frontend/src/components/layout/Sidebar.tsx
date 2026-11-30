import { Link, useLocation } from 'react-router-dom';

interface NavItem {
  name: string;
  href: string;
  icon: string;
}

const navigation: NavItem[] = [
  { name: 'Dashboard', href: '/dashboard', icon: '📊' },
  { name: 'Customers', href: '/customers', icon: '👥' },
  { name: 'Products', href: '/products', icon: '🪟' },
  { name: 'Measurements', href: '/measurements', icon: '📏' },
  { name: 'Quotations', href: '/quotations', icon: '📋' },
  { name: 'Orders', href: '/orders', icon: '🛒' },
  { name: 'Production', href: '/production', icon: '⚙️' },
  { name: 'Installation', href: '/installations', icon: '🔧' },
  { name: 'Finance', href: '/finance', icon: '💰' },
  { name: 'Inventory', href: '/inventory', icon: '📦' },
  { name: 'Reports', href: '/reports', icon: '📈' },
];

export const Sidebar = () => {
  const location = useLocation();

  return (
    <div className="flex flex-col w-64 bg-gradient-to-b from-gray-900 to-gray-800 min-h-screen">
      {/* Logo */}
      <div className="flex items-center justify-center h-16 px-4 bg-gray-900/50">
        <h1 className="text-2xl font-bold text-white">
          🪟 CurtainSaaS
        </h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = location.pathname === item.href || location.pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.name}
              to={item.href}
              className={`
                flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200
                ${isActive 
                  ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/50' 
                  : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }
              `}
            >
              <span className="text-xl mr-3">{item.icon}</span>
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* User info placeholder */}
      <div className="p-4 border-t border-gray-700">
        <div className="flex items-center">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-semibold">
            RK
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-white">Remzi Komerik</p>
            <p className="text-xs text-gray-400">Owner</p>
          </div>
        </div>
      </div>
    </div>
  );
};
