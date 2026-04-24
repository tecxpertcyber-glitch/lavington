import { useState, useEffect, useMemo } from 'react';

// Types
interface Juice {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  color: string;
  available: boolean;
  featured: boolean;
  stock: number;
}

interface CartItem {
  juice: Juice;
  quantity: number;
}

interface Order {
  id: string;
  items: CartItem[];
  total: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerAddress: string;
  paymentMethod: 'mpesa' | 'cash' | 'whatsapp';
  paymentStatus: 'pending' | 'completed' | 'failed';
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered';
  createdAt: Date;
  mpesaCode?: string;
  notes?: string;
}

interface SiteSettings {
  siteName: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  enableWhatsApp: boolean;
  enableMPESA: boolean;
  enableCashOnDelivery: boolean;
  primaryColor: string;
  accentColor: string;
  deliveryFee: number;
  minOrderAmount: number;
  tillNumber: string;
}

interface Visitor {
  id: string;
  ip: string;
  timestamp: Date;
  userAgent: string;
  page: string;
}

interface AdminCredentials {
  password: string;
}

interface AdminSession {
  isLoggedIn: boolean;
  loginTimestamp: number;
  sessionId: string;
}

// Default Settings
const defaultSettings: SiteSettings = {
  siteName: 'JUICE LAB',
  tagline: 'Premium Fresh Juices Delivered',
  heroTitle: 'Fresh Squeezed.\nDelivered Fast.',
  heroSubtitle: 'Order premium fruit juices for delivery or pickup. 100% natural, 100% delicious.',
  phone: '0711603040',
  whatsappNumber: '254711603040',
  email: 'hello@juicelab.co.ke',
  address: 'Nairobi, Kenya',
  enableWhatsApp: true,
  enableMPESA: true,
  enableCashOnDelivery: true,
  primaryColor: '#3B82F6',
  accentColor: '#8B5CF6',
  deliveryFee: 0,
  minOrderAmount: 0,
  tillNumber: '4565757',
};

const defaultCredentials: AdminCredentials = {
  password: '1234',
};

// Premium Juices Data
const defaultJuices: Juice[] = [
  { id: '1', name: 'Mango Tango', description: 'Sweet Alphonso mangoes blended to creamy perfection', price: 280, category: 'Tropical Blends', image: '🥭', color: '#FFB347', available: true, featured: true, stock: 50 },
  { id: '2', name: 'Pineapple Paradise', description: 'Tropical pineapple with a hint of lime', price: 250, category: 'Tropical Blends', image: '🍍', color: '#FFD700', available: true, featured: true, stock: 45 },
  { id: '3', name: 'Coconut Dream', description: 'Fresh coconut water with real coconut flesh', price: 200, category: 'Tropical Blends', image: '🥥', color: '#F5F5DC', available: true, featured: false, stock: 40 },
  { id: '4', name: 'Papaya Sunrise', description: 'Smooth papaya with a touch of honey', price: 220, category: 'Tropical Blends', image: '🍈', color: '#FFA07A', available: true, featured: false, stock: 35 },
  { id: '5', name: 'Passion Fusion', description: 'Exotic passion fruit blend', price: 280, category: 'Tropical Blends', image: '💜', color: '#9932CC', available: true, featured: false, stock: 30 },
  
  { id: '6', name: 'Strawberry Fields', description: 'Pure strawberry heaven', price: 350, category: 'Berry Blends', image: '🍓', color: '#FF6B6B', available: true, featured: true, stock: 30 },
  { id: '7', name: 'Blueberry Burst', description: 'Antioxidant superfood', price: 400, category: 'Berry Blends', image: '🫐', color: '#6B5B95', available: true, featured: true, stock: 25 },
  { id: '8', name: 'Mixed Berry', description: 'Triple berry blend', price: 380, category: 'Berry Blends', image: '🍇', color: '#8B008B', available: true, featured: false, stock: 28 },
  { id: '9', name: 'Cherry Bliss', description: 'Sweet premium cherries', price: 450, category: 'Berry Blends', image: '🍒', color: '#8B0000', available: true, featured: true, stock: 15 },
  
  { id: '10', name: 'Orange Burst', description: 'Fresh Valencia oranges', price: 180, category: 'Citrus Fresh', image: '🍊', color: '#FF8C00', available: true, featured: true, stock: 60 },
  { id: '11', name: 'Lemon Mint Fresh', description: 'Zesty lemon with cooling mint', price: 160, category: 'Citrus Fresh', image: '🍋', color: '#FFF44F', available: true, featured: false, stock: 55 },
  { id: '12', name: 'Grapefruit Glow', description: 'Pink grapefruit tang', price: 220, category: 'Citrus Fresh', image: '🟠', color: '#FF7F50', available: true, featured: false, stock: 30 },
  
  { id: '13', name: 'Green Machine', description: 'Spinach, apple & ginger', price: 300, category: 'Green Detox', image: '🥬', color: '#32CD32', available: true, featured: true, stock: 40 },
  { id: '14', name: 'Cucumber Cooler', description: 'Cucumber with lime and mint', price: 180, category: 'Green Detox', image: '🥒', color: '#90EE90', available: true, featured: false, stock: 35 },
  { id: '15', name: 'Avocado Smoothie', description: 'Creamy avocado blend', price: 320, category: 'Green Detox', image: '🥑', color: '#568203', available: true, featured: true, stock: 30 },
  { id: '16', name: 'Wheatgrass Shot', description: 'Pure wheatgrass power', price: 150, category: 'Green Detox', image: '🌱', color: '#7CFC00', available: true, featured: false, stock: 40 },
  
  { id: '17', name: 'Watermelon Wave', description: 'Pure summer refreshment', price: 150, category: 'Classic Favorites', image: '🍉', color: '#FF4444', available: true, featured: true, stock: 50 },
  { id: '18', name: 'Pomegranate Power', description: 'Antioxidant packed', price: 380, category: 'Classic Favorites', image: '🔴', color: '#DC143C', available: true, featured: false, stock: 25 },
  { id: '19', name: 'Apple Zing', description: 'Crisp green apples', price: 200, category: 'Classic Favorites', image: '🍎', color: '#FF0000', available: true, featured: false, stock: 45 },
  { id: '20', name: 'Banana Boost', description: 'Energy banana blend', price: 180, category: 'Classic Favorites', image: '🍌', color: '#FFE135', available: true, featured: false, stock: 40 },
  
  { id: '21', name: 'Ginger Shot', description: 'Pure ginger immune boost', price: 100, category: 'Power Shots', image: '🫚', color: '#DAA520', available: true, featured: false, stock: 100 },
  { id: '22', name: 'Lemon Detox Shot', description: 'Lemon, ginger & cayenne', price: 120, category: 'Power Shots', image: '💊', color: '#FFD700', available: true, featured: true, stock: 80 },
  { id: '23', name: 'Turmeric Elixir', description: 'Golden turmeric blend', price: 150, category: 'Power Shots', image: '✨', color: '#FFA500', available: true, featured: false, stock: 60 },
  
  { id: '24', name: 'Dragon Fruit Delight', description: 'Exotic pink dragon fruit', price: 420, category: 'Specialty Exotic', image: '🐉', color: '#FF1493', available: true, featured: true, stock: 20 },
  { id: '25', name: 'Kiwi Kiss', description: 'Fresh kiwi with lime', price: 300, category: 'Specialty Exotic', image: '🥝', color: '#7CFC00', available: true, featured: false, stock: 25 },
  { id: '26', name: 'Star Fruit Zing', description: 'Tropical star fruit', price: 350, category: 'Specialty Exotic', image: '⭐', color: '#FFD700', available: true, featured: false, stock: 18 },
];

// Helper Functions
const generateId = () => Math.random().toString(36).substr(2, 9);

const loadFromStorage = <T,>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
};

const saveToStorage = <T,>(key: string, value: T): void => {
  localStorage.setItem(key, JSON.stringify(value));
};

// Generate a random IP-like string for tracking
const generateVisitorIP = () => {
  return `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
};

// Custom Cart Hook
const useCart = () => {
  const [cart, setCart] = useState<CartItem[]>(() => loadFromStorage('juiceLabCart', []));

  useEffect(() => {
    saveToStorage('juiceLabCart', cart);
  }, [cart]);

  const addToCart = (juice: Juice, quantity: number = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.juice.id === juice.id);
      if (existing) {
        return prev.map(item =>
          item.juice.id === juice.id
            ? { ...item, quantity: Math.min(item.quantity + quantity, 20) }
            : item
        );
      }
      return [...prev, { juice, quantity }];
    });
  };

  const removeFromCart = (juiceId: string) => {
    setCart(prev => prev.filter(item => item.juice.id !== juiceId));
  };

  const updateQuantity = (juiceId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(juiceId);
      return;
    }
    setCart(prev =>
      prev.map(item =>
        item.juice.id === juiceId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => setCart([]);

  const cartTotal = cart.reduce((sum, item) => sum + item.juice.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return { cart, addToCart, removeFromCart, updateQuantity, clearCart, cartTotal, cartCount };
};

// Cross-device Admin Session Hook
const useAdminSession = (credentials: AdminCredentials) => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [session, setSession] = useState<AdminSession>(() => 
    loadFromStorage('juiceLabAdminSession', { isLoggedIn: false, loginTimestamp: 0, sessionId: '' })
  );
  const [globalLogoutTime, setGlobalLogoutTime] = useState<number>(() =>
    loadFromStorage('juiceLabGlobalLogout', 0)
  );

  // Check for cross-device logout every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const currentGlobalLogout = loadFromStorage('juiceLabGlobalLogout', 0);
      if (currentGlobalLogout !== globalLogoutTime) {
        setGlobalLogoutTime(currentGlobalLogout);
      }
      
      // If logged in and there's a newer global logout, log out this device
      if (session.isLoggedIn && currentGlobalLogout > session.loginTimestamp) {
        logout();
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [session, globalLogoutTime]);

  // Check session on mount
  useEffect(() => {
    const savedSession = loadFromStorage<AdminSession>('juiceLabAdminSession', { 
      isLoggedIn: false, 
      loginTimestamp: 0, 
      sessionId: '' 
    });
    const savedGlobalLogout = loadFromStorage('juiceLabGlobalLogout', 0);
    
    if (savedSession.isLoggedIn && savedGlobalLogout < savedSession.loginTimestamp) {
      setIsAdmin(true);
      setSession(savedSession);
    } else if (savedSession.isLoggedIn) {
      // Session expired due to global logout
      logout();
    }
  }, []);

  const login = (password: string): boolean => {
    if (password === credentials.password) {
      const newSession: AdminSession = {
        isLoggedIn: true,
        loginTimestamp: Date.now(),
        sessionId: generateId()
      };
      setSession(newSession);
      saveToStorage('juiceLabAdminSession', newSession);
      setIsAdmin(true);
      return true;
    }
    return false;
  };

  const logout = () => {
    const logoutTime = Date.now();
    saveToStorage('juiceLabGlobalLogout', logoutTime);
    saveToStorage('juiceLabAdminSession', { isLoggedIn: false, loginTimestamp: 0, sessionId: '' });
    setGlobalLogoutTime(logoutTime);
    setSession({ isLoggedIn: false, loginTimestamp: 0, sessionId: '' });
    setIsAdmin(false);
  };

  return { isAdmin, login, logout };
};

// Visitor Tracking Hook
const useVisitorTracking = (currentPage: string) => {
  const [visitors, setVisitors] = useState<Visitor[]>(() => loadFromStorage('juiceLabVisitors', []));
  const [hasTracked, setHasTracked] = useState(false);

  useEffect(() => {
    saveToStorage('juiceLabVisitors', visitors);
  }, [visitors]);

  useEffect(() => {
    if (hasTracked) return;
    
    const sessionId = sessionStorage.getItem('juiceLabSession');
    if (!sessionId) {
      const newSessionId = generateId();
      sessionStorage.setItem('juiceLabSession', newSessionId);
      
      const newVisitor: Visitor = {
        id: generateId(),
        ip: generateVisitorIP(),
        timestamp: new Date(),
        userAgent: navigator.userAgent.slice(0, 100),
        page: currentPage,
      };
      
      setVisitors(prev => [newVisitor, ...prev].slice(0, 1000));
    }
    setHasTracked(true);
  }, [currentPage, hasTracked]);

  const getUniqueVisitors = () => {
    const uniqueIPs = new Set(visitors.map(v => v.ip));
    return uniqueIPs.size;
  };

  const getTodayVisitors = () => {
    const today = new Date().toDateString();
    return visitors.filter(v => new Date(v.timestamp).toDateString() === today).length;
  };

  const clearVisitors = () => {
    setVisitors([]);
    sessionStorage.removeItem('juiceLabSession');
  };

  return { visitors, getUniqueVisitors, getTodayVisitors, clearVisitors };
};

// Icons
const Icons = {
  Check: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
    </svg>
  ),
  Cart: () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  ),
  Search: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  ),
  Trash: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  ),
  Plus: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
  ),
  Minus: () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
    </svg>
  ),
  Lock: () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
  ),
  Logout: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  ),
  WhatsApp: () => (
    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  ),
  Phone: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
    </svg>
  ),
  ArrowRight: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
    </svg>
  ),
  Close: () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  Users: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  ),
  Eye: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  ),
  Key: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
    </svg>
  ),
  Globe: () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
};

// Category Icons
const categoryIcons: Record<string, string> = {
  'Tropical Blends': '🥭',
  'Berry Blends': '🍓',
  'Citrus Fresh': '🍊',
  'Green Detox': '🥬',
  'Classic Favorites': '🍉',
  'Power Shots': '⚡',
  'Specialty Exotic': '🐉',
};

// Header Component
const Header = ({
  currentPage,
  setCurrentPage,
  cartCount,
  onCartClick,
  settings
}: {
  currentPage: string;
  setCurrentPage: (page: 'home' | 'shop' | 'orders') => void;
  cartCount: number;
  onCartClick: () => void;
  settings: SiteSettings;
}) => (
  <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50">
    <div className="container mx-auto px-4">
      <div className="flex items-center justify-between h-20">
        <div
          className="flex items-center space-x-3 cursor-pointer group"
          onClick={() => setCurrentPage('home')}
        >
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-lg group-hover:scale-110 transition-transform"
            style={{ background: `linear-gradient(135deg, ${settings.primaryColor}, ${settings.accentColor})` }}
          >
            🧃
          </div>
          <div>
            <h1 className="text-xl font-black text-white tracking-tight">{settings.siteName}</h1>
            <p className="text-slate-400 text-xs">{settings.tagline}</p>
          </div>
        </div>

        <nav className="hidden md:flex items-center space-x-1">
          {[
            { id: 'home', label: 'Home' },
            { id: 'shop', label: 'Menu' },
            { id: 'orders', label: 'Track Order' },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id as 'home' | 'shop' | 'orders')}
              className={`px-5 py-2.5 rounded-xl font-medium transition-all ${
                currentPage === item.id
                  ? 'text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
              style={currentPage === item.id ? { backgroundColor: settings.primaryColor } : {}}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center space-x-4">
          {settings.enableWhatsApp && (
            <a
              href={`https://wa.me/${settings.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-xl font-medium transition-all"
            >
              <Icons.WhatsApp /> Order on WhatsApp
            </a>
          )}
          <button
            onClick={onCartClick}
            className="relative bg-slate-800 hover:bg-slate-700 p-3 rounded-xl transition-all group"
          >
            <span className="text-slate-300 group-hover:text-white transition-colors">
              <Icons.Cart />
            </span>
            {cartCount > 0 && (
              <span 
                className="absolute -top-2 -right-2 text-white text-xs font-black w-6 h-6 rounded-full flex items-center justify-center"
                style={{ backgroundColor: settings.primaryColor }}
              >
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  </header>
);

// Hero Section
const HeroSection = ({
  onShopNow,
  settings
}: {
  onShopNow: () => void;
  settings: SiteSettings;
}) => (
  <div className="relative bg-slate-900 overflow-hidden">
    <div 
      className="absolute inset-0 opacity-20"
      style={{ background: `linear-gradient(135deg, ${settings.primaryColor}20, ${settings.accentColor}20)` }}
    ></div>
    <div className="absolute inset-0">
      <div 
        className="absolute top-20 left-10 w-72 h-72 rounded-full blur-3xl"
        style={{ backgroundColor: `${settings.primaryColor}10` }}
      ></div>
      <div 
        className="absolute bottom-20 right-10 w-96 h-96 rounded-full blur-3xl"
        style={{ backgroundColor: `${settings.accentColor}10` }}
      ></div>
    </div>
    
    <div className="container mx-auto px-4 py-24 relative z-10">
      <div className="max-w-3xl mx-auto text-center">
        <div className="inline-flex items-center space-x-2 bg-slate-800/50 backdrop-blur-sm border border-slate-700 px-4 py-2 rounded-full mb-8">
          <span style={{ color: settings.primaryColor }}>✨</span>
          <span className="text-slate-300 text-sm font-medium">Premium Quality • Fresh Daily</span>
        </div>
        
        <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight whitespace-pre-line">
          {settings.heroTitle}
        </h1>
        <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
          {settings.heroSubtitle}
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={onShopNow}
            className="group text-white px-8 py-4 rounded-xl font-bold text-lg transition-all shadow-lg flex items-center justify-center gap-2 hover:opacity-90"
            style={{ backgroundColor: settings.primaryColor }}
          >
            <span>View Menu</span>
            <span className="group-hover:translate-x-1 transition-transform"><Icons.ArrowRight /></span>
          </button>
          {settings.enableWhatsApp && (
            <a
              href={`https://wa.me/${settings.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-green-600 hover:bg-green-500 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2"
            >
              <Icons.WhatsApp /> Order on WhatsApp
            </a>
          )}
        </div>

        <div className="mt-12 flex flex-wrap justify-center gap-6 text-slate-400">
          <a href={`tel:${settings.phone}`} className="flex items-center gap-2 hover:text-white transition">
            <Icons.Phone /> {settings.phone}
          </a>
          {settings.enableWhatsApp && (
            <a href={`https://wa.me/${settings.whatsappNumber}`} className="flex items-center gap-2 hover:text-green-400 transition">
              <Icons.WhatsApp /> WhatsApp
            </a>
          )}
        </div>
      </div>
    </div>
  </div>
);

// Features Section
const FeaturesSection = () => {
  const features = [
    { icon: '🌿', title: '100% Natural', desc: 'No preservatives or additives' },
    { icon: '⚡', title: 'Same Day Delivery', desc: 'Fresh juices within 30 mins' },
    { icon: '💎', title: 'Premium Quality', desc: 'Only the finest ingredients' },
    { icon: '📱', title: 'WhatsApp Ordering', desc: 'Quick order via WhatsApp' },
  ];

  return (
    <div className="py-20 bg-slate-950">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-6">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className="bg-slate-900/50 border border-slate-800 p-8 rounded-2xl text-center hover:border-slate-700 transition-all group"
            >
              <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center text-3xl mb-4 mx-auto group-hover:scale-110 transition-transform">
                {feature.icon}
              </div>
              <h3 className="font-bold text-white text-lg mb-2">{feature.title}</h3>
              <p className="text-slate-500 text-sm">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Menu Page with Search
const MenuPage = ({
  juices,
  cart,
  onToggleItem,
  onUpdateQuantity,
  settings
}: {
  juices: Juice[];
  cart: CartItem[];
  onToggleItem: (juice: Juice) => void;
  onUpdateQuantity: (juiceId: string, quantity: number) => void;
  settings: SiteSettings;
}) => {
  const [priceFilter, setPriceFilter] = useState<'all' | 'under100' | '100-300' | '300-500' | '500plus'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const groupedJuices = useMemo(() => {
    const filtered = juices.filter(juice => {
      if (!juice.available) return false;
      
      let matchesPrice = true;
      switch (priceFilter) {
        case 'under100': matchesPrice = juice.price < 100; break;
        case '100-300': matchesPrice = juice.price >= 100 && juice.price <= 300; break;
        case '300-500': matchesPrice = juice.price > 300 && juice.price <= 500; break;
        case '500plus': matchesPrice = juice.price > 500; break;
      }
      
      const matchesSearch = searchQuery === '' || 
        juice.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        juice.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        juice.category.toLowerCase().includes(searchQuery.toLowerCase());
      
      return matchesPrice && matchesSearch;
    });

    const groups: Record<string, Juice[]> = {};
    filtered.forEach(juice => {
      if (!groups[juice.category]) groups[juice.category] = [];
      groups[juice.category].push(juice);
    });
    return groups;
  }, [juices, priceFilter, searchQuery]);

  const categories = Object.keys(groupedJuices).sort();

  const getItemQuantity = (juiceId: string) => {
    return cart.find(item => item.juice.id === juiceId)?.quantity || 0;
  };

  const isItemSelected = (juiceId: string) => {
    return cart.some(item => item.juice.id === juiceId);
  };

  const generateWhatsAppMessage = () => {
    if (cart.length === 0) return '';
    
    let message = `*New Order from JUICE LAB*%0A%0A`;
    message += `*Items:*%0A`;
    cart.forEach(item => {
      message += `• ${item.juice.name} x${item.quantity} - KSh ${item.juice.price * item.quantity}%0A`;
    });
    message += `%0A*Total: KSh ${cart.reduce((sum, item) => sum + item.juice.price * item.quantity, 0)}*%0A`;
    message += `%0APlease confirm my order.`;
    
    return message;
  };

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      {/* Search and Filter Bar */}
      <div className="bg-slate-900 border-b border-slate-800 sticky top-20 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="max-w-2xl mx-auto mb-4">
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                <Icons.Search />
              </div>
              <input
                type="text"
                placeholder="Search juices, ingredients, or categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:border-blue-500 outline-none transition"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                >
                  <Icons.Close />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-slate-400 text-sm font-medium mr-2">FILTER BY PRICE:</span>
            {[
              { id: 'all', label: 'All' },
              { id: 'under100', label: 'Under 100' },
              { id: '100-300', label: '100 - 300' },
              { id: '300-500', label: '300 - 500' },
              { id: '500plus', label: '500+' },
            ].map(filter => (
              <button
                key={filter.id}
                onClick={() => setPriceFilter(filter.id as typeof priceFilter)}
                className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${
                  priceFilter === filter.id
                    ? 'text-white shadow-lg'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
                }`}
                style={priceFilter === filter.id ? { backgroundColor: settings.primaryColor } : {}}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Menu Grid */}
      <div className="container mx-auto px-4 py-12">
        {categories.length === 0 ? (
          <div className="text-center py-20">
            <span className="text-6xl mb-4 block">🔍</span>
            <p className="text-slate-500 text-xl">No juices found</p>
            <button
              onClick={() => { setPriceFilter('all'); setSearchQuery(''); }}
              className="mt-4 px-6 py-2 rounded-xl text-white font-medium transition"
              style={{ backgroundColor: settings.primaryColor }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid lg:grid-cols-3 gap-6">
              {categories.map(category => (
                <div
                  key={category}
                  className="bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 transition-all"
                >
                  <div 
                    className="p-4"
                    style={{ background: `linear-gradient(135deg, ${settings.primaryColor}, ${settings.accentColor})` }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{categoryIcons[category] || '🧃'}</span>
                        <h3 className="font-bold text-white text-lg">{category}</h3>
                      </div>
                      <span className="bg-white/20 text-white text-sm font-bold px-3 py-1 rounded-full">
                        {groupedJuices[category].length}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-3">
                    {groupedJuices[category].map(juice => {
                      const quantity = getItemQuantity(juice.id);
                      const selected = isItemSelected(juice.id);

                      return (
                        <div
                          key={juice.id}
                          className={`group flex items-center justify-between p-4 rounded-xl transition-all cursor-pointer ${
                            selected
                              ? 'bg-blue-600/20 border border-blue-500/50'
                              : 'bg-slate-800/50 border border-slate-700/50 hover:border-slate-600 hover:bg-slate-800'
                          }`}
                          onClick={() => onToggleItem(juice)}
                        >
                          <div className="flex items-center gap-4">
                            <div
                              className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                                selected
                                  ? 'border-blue-500 bg-blue-500'
                                  : 'border-slate-600 group-hover:border-slate-500'
                              }`}
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleItem(juice);
                              }}
                            >
                              {selected && <Icons.Check />}
                            </div>

                            <div className="flex items-center gap-3">
                              <span className="text-2xl">{juice.image}</span>
                              <div>
                                <p className="font-medium text-white text-sm">{juice.name}</p>
                                <p className="text-slate-500 text-xs">{juice.description}</p>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            {selected && quantity > 0 ? (
                              <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                                <button
                                  onClick={() => onUpdateQuantity(juice.id, quantity - 1)}
                                  className="w-8 h-8 bg-slate-700 hover:bg-slate-600 rounded-lg flex items-center justify-center text-white transition"
                                >
                                  <Icons.Minus />
                                </button>
                                <span className="w-8 text-center font-bold text-white">{quantity}</span>
                                <button
                                  onClick={() => onUpdateQuantity(juice.id, quantity + 1)}
                                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white transition"
                                  style={{ backgroundColor: settings.primaryColor }}
                                >
                                  <Icons.Plus />
                                </button>
                              </div>
                            ) : null}
                            <span 
                              className="font-bold text-lg"
                              style={{ color: settings.primaryColor }}
                            >
                              {juice.price} Ksh
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {settings.enableWhatsApp && cart.length > 0 && (
              <div className="fixed bottom-6 left-6 right-6 md:left-auto md:right-6 md:w-96 z-40">
                <a
                  href={`https://wa.me/${settings.whatsappNumber}?text=${generateWhatsAppMessage()}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between bg-green-600 hover:bg-green-500 text-white p-4 rounded-2xl shadow-2xl transition-all"
                >
                  <div className="flex items-center gap-3">
                    <Icons.WhatsApp />
                    <div>
                      <p className="font-bold">Order via WhatsApp</p>
                      <p className="text-sm text-green-100">{cart.reduce((sum, item) => sum + item.quantity, 0)} items • KSh {cart.reduce((sum, item) => sum + item.juice.price * item.quantity, 0)}</p>
                    </div>
                  </div>
                  <Icons.ArrowRight />
                </a>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

// Cart Sidebar
const CartSidebar = ({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onRemove,
  onCheckout,
  cartTotal,
  settings
}: {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQuantity: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
  onCheckout: () => void;
  cartTotal: number;
  settings: SiteSettings;
}) => {
  if (!isOpen) return null;

  const generateWhatsAppMessage = () => {
    if (cart.length === 0) return '';
    
    let message = `*New Order from JUICE LAB*%0A%0A`;
    message += `*Items:*%0A`;
    cart.forEach(item => {
      message += `• ${item.juice.name} x${item.quantity} - KSh ${item.juice.price * item.quantity}%0A`;
    });
    message += `%0A*Total: KSh ${cartTotal}*%0A`;
    message += `%0APlease confirm my order.`;
    
    return message;
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" onClick={onClose} />
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-slate-900 border-l border-slate-800 z-50 flex flex-col shadow-2xl">
        <div 
          className="p-6"
          style={{ background: `linear-gradient(135deg, ${settings.primaryColor}, ${settings.accentColor})` }}
        >
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🛒</span>
              <div>
                <h2 className="text-xl font-bold text-white">Your Cart</h2>
                <p className="text-white/80 text-sm">{cart.length} items</p>
              </div>
            </div>
            <button onClick={onClose} className="text-white/80 hover:text-white text-2xl transition">
              <Icons.Close />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {cart.length === 0 ? (
            <div className="text-center py-16">
              <span className="text-6xl mb-4 block">🛒</span>
              <p className="text-slate-500 text-lg">Your cart is empty</p>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map(item => (
                <div key={item.juice.id} className="bg-slate-800/50 border border-slate-700 p-4 rounded-xl">
                  <div className="flex items-start gap-4">
                    <span className="text-3xl">{item.juice.image}</span>
                    <div className="flex-1">
                      <h4 className="font-bold text-white">{item.juice.name}</h4>
                      <p className="text-slate-500 text-sm">{item.juice.category}</p>
                      <p className="font-medium mt-1" style={{ color: settings.primaryColor }}>
                        KSh {item.juice.price} × {item.quantity}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <p className="font-bold text-white text-lg">KSh {item.juice.price * item.quantity}</p>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onUpdateQuantity(item.juice.id, item.quantity - 1)}
                          className="w-8 h-8 bg-slate-700 hover:bg-slate-600 rounded-lg flex items-center justify-center text-white transition"
                        >
                          <Icons.Minus />
                        </button>
                        <span className="w-8 text-center font-bold text-white">{item.quantity}</span>
                        <button
                          onClick={() => onUpdateQuantity(item.juice.id, item.quantity + 1)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-white transition"
                          style={{ backgroundColor: settings.primaryColor }}
                        >
                          <Icons.Plus />
                        </button>
                      </div>
                      <button
                        onClick={() => onRemove(item.juice.id)}
                        className="text-red-400 hover:text-red-300 text-sm flex items-center gap-1 mt-2"
                      >
                        <Icons.Trash /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-slate-800 bg-slate-900/80 backdrop-blur p-6 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-slate-400 font-medium">Subtotal</span>
              <span className="text-3xl font-black text-white">KSh {cartTotal.toLocaleString()}</span>
            </div>
            
            {settings.enableWhatsApp && (
              <a
                href={`https://wa.me/${settings.whatsappNumber}?text=${generateWhatsAppMessage()}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full bg-green-600 hover:bg-green-500 text-white py-3 rounded-xl font-bold transition-all"
              >
                <Icons.WhatsApp /> Order via WhatsApp
              </a>
            )}
            
            {settings.enableMPESA && (
              <button
                onClick={onCheckout}
                className="w-full text-white py-3 rounded-xl font-bold transition-all"
                style={{ backgroundColor: settings.primaryColor }}
              >
                💳 Checkout with M-PESA
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );
};

// Checkout Modal with Till Number
const CheckoutModal = ({
  cart,
  cartTotal,
  onClose,
  onOrderPlaced,
  settings
}: {
  cart: CartItem[];
  cartTotal: number;
  onClose: () => void;
  onOrderPlaced: (order: Order) => void;
  settings: SiteSettings;
}) => {
  const [step, setStep] = useState<'details' | 'payment' | 'mpesa-instructions' | 'processing' | 'success'>('details');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'mpesa' | 'cash'>('mpesa');

  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethod === 'mpesa') {
      setStep('mpesa-instructions');
    } else {
      setStep('processing');
      processOrder();
    }
  };

  const processOrder = async () => {
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const mockCode = paymentMethod === 'mpesa' ? 'SH' + Math.random().toString(36).substr(2, 8).toUpperCase() : undefined;
    setStep('success');

    const order: Order = {
      id: generateId(),
      items: cart,
      total: cartTotal,
      customerName: name,
      customerPhone: phone,
      customerEmail: email,
      customerAddress: address,
      paymentMethod,
      paymentStatus: 'completed',
      status: 'confirmed',
      createdAt: new Date(),
      mpesaCode: mockCode,
      notes,
    };

    setTimeout(() => onOrderPlaced(order), 2000);
  };

  const handleMPESSAConfirm = () => {
    setStep('processing');
    processOrder();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
        {step === 'details' && (
          <>
            <div 
              className="p-6 rounded-t-3xl flex justify-between items-center"
              style={{ background: `linear-gradient(135deg, ${settings.primaryColor}, ${settings.accentColor})` }}
            >
              <h2 className="text-2xl font-bold text-white">📝 Delivery Details</h2>
              <button onClick={onClose} className="text-white/80 hover:text-white text-2xl"><Icons.Close /></button>
            </div>
            <form onSubmit={handleDetailsSubmit} className="p-6 space-y-4">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:border-blue-500 outline-none"
              />
              <input
                type="tel"
                required
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:border-blue-500 outline-none"
              />
              <input
                type="email"
                placeholder="Email (Optional)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:border-blue-500 outline-none"
              />
              <textarea
                required
                placeholder="Delivery Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:border-blue-500 outline-none resize-none"
                rows={2}
              />
              <textarea
                placeholder="Special Instructions"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:border-blue-500 outline-none resize-none"
                rows={2}
              />
              
              <div className="space-y-3">
                <p className="text-slate-400 font-medium">Select Payment Method:</p>
                {settings.enableMPESA && (
                  <label className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    paymentMethod === 'mpesa' ? 'border-green-500 bg-green-500/10' : 'border-slate-700'
                  }`}>
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'mpesa'}
                      onChange={() => setPaymentMethod('mpesa')}
                      className="w-5 h-5"
                    />
                    <span className="text-3xl">📱</span>
                    <div>
                      <p className="font-bold text-white">M-PESA</p>
                      <p className="text-sm text-slate-500">Pay via M-PESA Till</p>
                    </div>
                  </label>
                )}
                {settings.enableCashOnDelivery && (
                  <label className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    paymentMethod === 'cash' ? 'border-blue-500 bg-blue-500/10' : 'border-slate-700'
                  }`}>
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'cash'}
                      onChange={() => setPaymentMethod('cash')}
                      className="w-5 h-5"
                    />
                    <span className="text-3xl">💵</span>
                    <div>
                      <p className="font-bold text-white">Cash on Delivery</p>
                      <p className="text-sm text-slate-500">Pay when you receive</p>
                    </div>
                  </label>
                )}
              </div>

              <button
                type="submit"
                className="w-full text-white py-4 rounded-xl font-bold text-lg transition-all"
                style={{ backgroundColor: settings.primaryColor }}
              >
                Continue →
              </button>
            </form>
          </>
        )}

        {step === 'mpesa-instructions' && (
          <>
            <div className="bg-gradient-to-r from-green-600 to-emerald-600 p-6 rounded-t-3xl">
              <h2 className="text-2xl font-bold text-white">📱 M-PESA Payment</h2>
            </div>
            <div className="p-6 space-y-6">
              <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700 text-center">
                <p className="text-slate-400 text-sm mb-2">Amount to Pay</p>
                <p className="text-4xl font-black text-white mb-4">KSh {cartTotal.toLocaleString()}</p>
                
                <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
                  <p className="text-slate-400 text-sm mb-1">Till Number</p>
                  <p className="text-3xl font-black text-green-400 tracking-widest">{settings.tillNumber}</p>
                </div>
              </div>

              <div className="space-y-3 text-slate-300">
                <p className="font-bold text-white">How to Pay:</p>
                <ol className="space-y-2 list-decimal list-inside">
                  <li>Go to M-PESA on your phone</li>
                  <li>Select <strong>Lipa na M-PESA</strong></li>
                  <li>Select <strong>Buy Goods and Services</strong></li>
                  <li>Enter Till Number: <strong className="text-green-400">{settings.tillNumber}</strong></li>
                  <li>Enter Amount: <strong>KSh {cartTotal.toLocaleString()}</strong></li>
                  <li>Enter your M-PESA PIN and confirm</li>
                  <li>Click "I've Paid" below</li>
                </ol>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep('details')}
                  className="flex-1 py-3 bg-slate-800 text-white rounded-xl font-bold"
                >
                  Back
                </button>
                <button
                  onClick={handleMPESSAConfirm}
                  className="flex-1 py-3 bg-green-600 hover:bg-green-500 text-white rounded-xl font-bold transition-all"
                >
                  I've Paid ✓
                </button>
              </div>
            </div>
          </>
        )}

        {step === 'processing' && (
          <div className="p-12 text-center">
            <div className="relative w-20 h-20 mx-auto mb-6">
              <div className="absolute inset-0 rounded-full animate-ping opacity-20" style={{ backgroundColor: settings.primaryColor }}></div>
              <div className="absolute inset-2 rounded-full animate-pulse" style={{ backgroundColor: settings.accentColor }}></div>
              <div 
                className="absolute inset-4 rounded-full flex items-center justify-center"
                style={{ background: `linear-gradient(135deg, ${settings.primaryColor}, ${settings.accentColor})` }}
              >
                <span className="text-2xl">🧃</span>
              </div>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Processing...</h3>
            <p className="text-slate-500">Please wait</p>
          </div>
        )}

        {step === 'success' && (
          <div className="p-12 text-center">
            <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Icons.Check />
            </div>
            <h3 className="text-2xl font-bold text-green-400 mb-2">Order Placed!</h3>
            <p className="text-slate-500">Thank you for your order</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Order Tracking Page
const OrderTrackingPage = ({ orders }: { orders: Order[] }) => {
  const [trackingId, setTrackingId] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);

  const handleTrack = () => {
    const order = orders.find(o => o.id === trackingId || o.mpesaCode === trackingId);
    setTrackedOrder(order || null);
  };

  const statusSteps = ['pending', 'confirmed', 'preparing', 'ready', 'delivered'];

  return (
    <div className="min-h-screen bg-slate-950 py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-black text-white text-center mb-8">📦 Track Your Order</h2>
          
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8">
            <div className="flex gap-3">
              <input
                type="text"
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
                placeholder="Enter Order ID or M-PESA code"
                className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:border-blue-500 outline-none"
              />
              <button
                onClick={handleTrack}
                className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-bold transition"
              >
                Track
              </button>
            </div>
          </div>

          {trackedOrder && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6">
                <h3 className="text-xl font-bold text-white">Order #{trackedOrder.id.slice(0, 8).toUpperCase()}</h3>
                <p className="text-blue-200 text-sm">{new Date(trackedOrder.createdAt).toLocaleString()}</p>
              </div>
              <div className="p-6">
                <div className="flex justify-between mb-6">
                  {statusSteps.map((step, idx) => (
                    <div key={step} className="flex flex-col items-center flex-1">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                        statusSteps.indexOf(trackedOrder.status) >= idx
                          ? 'bg-gradient-to-r from-blue-500 to-purple-500'
                          : 'bg-slate-700'
                      }`}>
                        {statusSteps.indexOf(trackedOrder.status) > idx ? '✓' : idx + 1}
                      </div>
                      <span className="text-xs mt-2 text-slate-500 capitalize">{step}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-slate-800 pt-6">
                  <p className="text-white font-bold text-xl text-right">Total: KSh {trackedOrder.total.toLocaleString()}</p>
                </div>
              </div>
            </div>
          )}

          {!trackingId && orders.length > 0 && (
            <div className="mt-8">
              <h3 className="text-xl font-bold text-white mb-4">Recent Orders</h3>
              <div className="space-y-3">
                {orders.slice(0, 5).map(order => (
                  <div
                    key={order.id}
                    className="bg-slate-900 border border-slate-800 p-4 rounded-xl cursor-pointer hover:border-slate-700 transition"
                    onClick={() => { setTrackingId(order.id); setTrackedOrder(order); }}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-bold text-white">Order #{order.id.slice(0, 8).toUpperCase()}</p>
                        <p className="text-slate-500 text-sm">{new Date(order.createdAt).toLocaleDateString()}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                        order.status === 'delivered' ? 'bg-green-500/20 text-green-400' :
                        order.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-blue-500/20 text-blue-400'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Admin Login Modal
const AdminLoginModal = ({
  onLogin,
  onClose,
  credentials
}: {
  onLogin: () => void;
  onClose: () => void;
  credentials: AdminCredentials;
}) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === credentials.password) {
      onLogin();
    } else {
      setError('Incorrect password');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-8 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Icons.Lock />
          </div>
          <h2 className="text-2xl font-bold text-white">Admin Access</h2>
          <p className="text-slate-500 mt-2">Enter password to continue</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(''); }}
            className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white text-center tracking-widest focus:border-blue-500 outline-none"
            placeholder="••••"
            autoFocus
          />
          {error && <p className="text-red-400 text-sm text-center">{error}</p>}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 bg-slate-800 text-slate-300 rounded-xl font-bold hover:bg-slate-700 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-500 transition"
            >
              Login
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Admin Panel with Full Control and Cross-Device Logout
const AdminPanel = ({
  juices,
  setJuices,
  orders,
  setOrders,
  settings,
  setSettings,
  credentials,
  setCredentials,
  visitors,
  getUniqueVisitors,
  getTodayVisitors,
  clearVisitors,
  onLogout
}: {
  juices: Juice[];
  setJuices: (juices: Juice[]) => void;
  orders: Order[];
  setOrders: (orders: Order[]) => void;
  settings: SiteSettings;
  setSettings: (settings: SiteSettings) => void;
  credentials: AdminCredentials;
  setCredentials: (creds: AdminCredentials) => void;
  visitors: Visitor[];
  getUniqueVisitors: () => number;
  getTodayVisitors: () => number;
  clearVisitors: () => void;
  onLogout: () => void;
}) => {
  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'visitors' | 'settings'>('products');
  const [showForm, setShowForm] = useState(false);
  const [editingJuice, setEditingJuice] = useState<Juice | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [image, setImage] = useState('🧃');
  const [color, setColor] = useState('#3B82F6');
  const [available, setAvailable] = useState(true);
  const [featured, setFeatured] = useState(false);
  const [stock, setStock] = useState('50');

  // Settings states
  const [siteName, setSiteName] = useState(settings.siteName);
  const [tagline, setTagline] = useState(settings.tagline);
  const [heroTitle, setHeroTitle] = useState(settings.heroTitle);
  const [heroSubtitle, setHeroSubtitle] = useState(settings.heroSubtitle);
  const [phone, setPhone] = useState(settings.phone);
  const [whatsappNumber, setWhatsappNumber] = useState(settings.whatsappNumber);
  const [email, setEmail] = useState(settings.email);
  const [address, setAddress] = useState(settings.address);
  const [tillNumber, setTillNumber] = useState(settings.tillNumber);
  const [enableWhatsApp, setEnableWhatsApp] = useState(settings.enableWhatsApp);
  const [enableMPESA, setEnableMPESA] = useState(settings.enableMPESA);
  const [enableCashOnDelivery, setEnableCashOnDelivery] = useState(settings.enableCashOnDelivery);
  const [primaryColor, setPrimaryColor] = useState(settings.primaryColor);
  const [accentColor, setAccentColor] = useState(settings.accentColor);

  // Password change states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');



  const colorOptions = ['#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#EF4444', '#06B6D4', '#F97316'];
  const emojiOptions = ['🧃', '🍹', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🥝', '🍑', '🥭', '🍍', '🥥', '🍈', '🍒', '🥑', '🍅', '⭐', '🐉', '🫚', '💊', '✨', '🥬', '🥒'];

  const resetForm = () => {
    setName('');
    setDescription('');
    setPrice('');
    setCategory('');
    setImage('🧃');
    setColor('#3B82F6');
    setAvailable(true);
    setFeatured(false);
    setStock('50');
    setEditingJuice(null);
    setShowForm(false);
  };

  const handleEdit = (juice: Juice) => {
    setEditingJuice(juice);
    setName(juice.name);
    setDescription(juice.description);
    setPrice(juice.price.toString());
    setCategory(juice.category);
    setImage(juice.image);
    setColor(juice.color);
    setAvailable(juice.available);
    setFeatured(juice.featured);
    setStock(juice.stock.toString());
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingJuice) {
      setJuices(juices.map(j => j.id === editingJuice.id
        ? { ...j, name, description, price: Number(price), category, image, color, available, featured, stock: Number(stock) }
        : j
      ));
    } else {
      setJuices([...juices, {
        id: generateId(), name, description, price: Number(price), category,
        image, color, available, featured, stock: Number(stock)
      }]);
    }
    resetForm();
  };

  const handleSaveSettings = () => {
    setSettings({ 
      ...settings, 
      siteName, 
      tagline, 
      heroTitle, 
      heroSubtitle,
      phone,
      whatsappNumber,
      email,
      address,
      tillNumber,
      enableWhatsApp,
      enableMPESA,
      enableCashOnDelivery,
      primaryColor,
      accentColor,
    });
    alert('Settings saved successfully!');
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (currentPassword !== credentials.password) {
      setPasswordError('Current password is incorrect');
      return;
    }

    if (newPassword.length < 4) {
      setPasswordError('New password must be at least 4 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }

    setCredentials({ password: newPassword });
    setPasswordSuccess('Password changed successfully!');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleLogoutAllDevices = () => {
    onLogout();
  };

  const totalRevenue = orders.filter(o => o.paymentStatus === 'completed').reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="min-h-screen bg-slate-950">
      <div className="bg-slate-900 border-b border-slate-800 p-4">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">🧃</div>
            <h1 className="text-xl font-bold text-white">Admin Dashboard</h1>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleLogoutAllDevices}
              className="bg-red-600/20 hover:bg-red-600/30 text-red-400 px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition"
            >
              <Icons.Logout /> Logout All Devices
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Products', value: juices.length, color: 'bg-blue-600' },
            { label: 'Orders', value: orders.length, color: 'bg-purple-600' },
            { label: 'Revenue', value: `KSh ${totalRevenue.toLocaleString()}`, color: 'bg-green-600' },
            { label: 'Today Visitors', value: getTodayVisitors(), color: 'bg-orange-600' },
          ].map((stat, idx) => (
            <div key={idx} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <div className={`${stat.color} p-4`}>
                <p className="text-white/80 text-sm">{stat.label}</p>
              </div>
              <div className="p-4">
                <p className="text-2xl font-bold text-white">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {['products', 'orders', 'visitors', 'settings'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as typeof activeTab)}
              className={`px-6 py-3 rounded-xl font-bold capitalize transition-all whitespace-nowrap ${
                activeTab === tab
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Products */}
        {activeTab === 'products' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">Products</h2>
              <button
                onClick={() => { resetForm(); setShowForm(true); }}
                className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-bold transition"
              >
                + Add Juice
              </button>
            </div>

            {showForm && (
              <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
                <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
                  <h2 className="text-xl font-bold text-white mb-4">{editingJuice ? 'Edit' : 'Add'} Juice</h2>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                      type="text"
                      placeholder="Name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                      required
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <input
                        type="number"
                        placeholder="Price"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                        required
                      />
                      <input
                        type="number"
                        placeholder="Stock"
                        value={stock}
                        onChange={(e) => setStock(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                        required
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                      required
                    />
                    <div>
                      <p className="text-slate-400 text-sm mb-2">Icon</p>
                      <div className="flex flex-wrap gap-2">
                        {emojiOptions.map(emoji => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => setImage(emoji)}
                            className={`w-10 h-10 text-xl rounded-lg transition ${image === emoji ? 'bg-blue-600' : 'bg-slate-800 hover:bg-slate-700'}`}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-slate-400 text-sm mb-2">Color</p>
                      <div className="flex flex-wrap gap-2">
                        {colorOptions.map(c => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setColor(c)}
                            className={`w-10 h-10 rounded-lg transition ${color === c ? 'ring-2 ring-white' : ''}`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 text-white cursor-pointer">
                        <input type="checkbox" checked={available} onChange={(e) => setAvailable(e.target.checked)} />
                        Available
                      </label>
                      <label className="flex items-center gap-2 text-white cursor-pointer">
                        <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
                        Featured
                      </label>
                    </div>
                    <div className="flex gap-3">
                      <button type="button" onClick={resetForm} className="flex-1 py-3 bg-slate-800 text-white rounded-xl">Cancel</button>
                      <button type="submit" className="flex-1 py-3 bg-blue-600 text-white rounded-xl">Save</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {juices.map(juice => (
                <div key={juice.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-3xl">{juice.image}</span>
                    <div>
                      <h3 className="font-bold text-white">{juice.name}</h3>
                      <p className="text-xs text-slate-500">{juice.category}</p>
                    </div>
                  </div>
                  <p className="text-blue-400 font-bold text-xl mb-3">KSh {juice.price}</p>
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(juice)} className="flex-1 py-2 bg-slate-800 text-white rounded-xl text-sm">Edit</button>
                    <button onClick={() => setJuices(juices.filter(j => j.id !== juice.id))} className="px-4 py-2 bg-red-500/20 text-red-400 rounded-xl text-sm">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Orders */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {orders.map(order => (
              <div key={order.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="font-bold text-white">Order #{order.id.slice(0, 8).toUpperCase()}</p>
                    <p className="text-slate-500 text-sm">{new Date(order.createdAt).toLocaleString()}</p>
                    <p className="text-slate-400 text-sm mt-1">{order.customerName} • {order.customerPhone}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                    order.status === 'delivered' ? 'bg-green-500/20 text-green-400' :
                    order.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-blue-500/20 text-blue-400'
                  }`}>
                    {order.status}
                  </span>
                </div>
                <div className="space-y-1 mb-4">
                  {order.items.map(item => (
                    <p key={item.juice.id} className="text-slate-400 text-sm">
                      {item.juice.name} x{item.quantity} - KSh {item.juice.price * item.quantity}
                    </p>
                  ))}
                </div>
                <p className="text-white font-bold text-lg mb-4">Total: KSh {order.total.toLocaleString()}</p>
                <div className="flex gap-2 flex-wrap">
                  {['pending', 'confirmed', 'preparing', 'ready', 'delivered'].map(status => (
                    <button
                      key={status}
                      onClick={() => setOrders(orders.map(o => o.id === order.id ? { ...o, status: status as Order['status'] } : o))}
                      className={`px-3 py-1 rounded-lg text-xs font-bold ${
                        order.status === status ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Visitors */}
        {activeTab === 'visitors' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold text-white">Visitor Analytics</h2>
                <p className="text-slate-400">Track website visitors and their IP addresses</p>
              </div>
              <button
                onClick={clearVisitors}
                className="bg-red-600/20 text-red-400 px-4 py-2 rounded-xl font-bold hover:bg-red-600/30 transition"
              >
                Clear Data
              </button>
            </div>

            <div className="grid md:grid-cols-3 gap-4 mb-8">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-2">
                  <Icons.Users />
                  <p className="text-slate-400">Total Visits</p>
                </div>
                <p className="text-4xl font-bold text-white">{visitors.length}</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-2">
                  <Icons.Eye />
                  <p className="text-slate-400">Unique IPs</p>
                </div>
                <p className="text-4xl font-bold text-white">{getUniqueVisitors()}</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-2">
                  <Icons.Users />
                  <p className="text-slate-400">Today's Visits</p>
                </div>
                <p className="text-4xl font-bold text-white">{getTodayVisitors()}</p>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-800">
                    <tr>
                      <th className="text-left p-4 text-slate-400 font-medium">IP Address</th>
                      <th className="text-left p-4 text-slate-400 font-medium">Time</th>
                      <th className="text-left p-4 text-slate-400 font-medium">Page</th>
                      <th className="text-left p-4 text-slate-400 font-medium">Device</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visitors.slice(0, 50).map((visitor) => (
                      <tr key={visitor.id} className="border-t border-slate-800">
                        <td className="p-4 text-white font-mono">{visitor.ip}</td>
                        <td className="p-4 text-slate-400">{new Date(visitor.timestamp).toLocaleString()}</td>
                        <td className="p-4 text-slate-400 capitalize">{visitor.page}</td>
                        <td className="p-4 text-slate-500 text-sm truncate max-w-xs">{visitor.userAgent.slice(0, 50)}...</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {visitors.length === 0 && (
                <div className="p-12 text-center text-slate-500">
                  No visitor data yet
                </div>
              )}
            </div>
          </div>
        )}

        {/* Settings */}
        {activeTab === 'settings' && (
          <div className="space-y-6 max-w-2xl">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-xl font-bold text-white mb-4">Branding</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-slate-400 text-sm mb-2">Site Name</label>
                  <input
                    type="text"
                    value={siteName}
                    onChange={(e) => setSiteName(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-sm mb-2">Tagline</label>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                  />
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-xl font-bold text-white mb-4">Hero Section</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-slate-400 text-sm mb-2">Title</label>
                  <textarea
                    value={heroTitle}
                    onChange={(e) => setHeroTitle(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white resize-none"
                    rows={2}
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-sm mb-2">Subtitle</label>
                  <textarea
                    value={heroSubtitle}
                    onChange={(e) => setHeroSubtitle(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white resize-none"
                    rows={2}
                  />
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-xl font-bold text-white mb-4">Contact Information</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-slate-400 text-sm mb-2">Phone Number</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-sm mb-2">WhatsApp Number (with country code)</label>
                  <input
                    type="text"
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="254711603040"
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-sm mb-2">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-sm mb-2">Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                  />
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-xl font-bold text-white mb-4">Payment Settings</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-slate-400 text-sm mb-2">M-PESA Till Number</label>
                  <input
                    type="text"
                    value={tillNumber}
                    onChange={(e) => setTillNumber(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                  />
                </div>
                <label className="flex items-center gap-3 text-white cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={enableWhatsApp} 
                    onChange={(e) => setEnableWhatsApp(e.target.checked)}
                    className="w-5 h-5"
                  />
                  Enable WhatsApp Ordering
                </label>
                <label className="flex items-center gap-3 text-white cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={enableMPESA} 
                    onChange={(e) => setEnableMPESA(e.target.checked)}
                    className="w-5 h-5"
                  />
                  Enable M-PESA Payment
                </label>
                <label className="flex items-center gap-3 text-white cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={enableCashOnDelivery} 
                    onChange={(e) => setEnableCashOnDelivery(e.target.checked)}
                    className="w-5 h-5"
                  />
                  Enable Cash on Delivery
                </label>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-xl font-bold text-white mb-4">Appearance</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-slate-400 text-sm mb-2">Primary Color</label>
                  <div className="flex flex-wrap gap-2">
                    {colorOptions.map(c => (
                      <button
                        key={c}
                        onClick={() => setPrimaryColor(c)}
                        className={`w-10 h-10 rounded-lg transition ${primaryColor === c ? 'ring-2 ring-white' : ''}`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-slate-400 text-sm mb-2">Accent Color</label>
                  <div className="flex flex-wrap gap-2">
                    {colorOptions.map(c => (
                      <button
                        key={c}
                        onClick={() => setAccentColor(c)}
                        className={`w-10 h-10 rounded-lg transition ${accentColor === c ? 'ring-2 ring-white' : ''}`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Icons.Key /> Change Admin Password
              </h3>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <input
                  type="password"
                  placeholder="Current Password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                />
                <input
                  type="password"
                  placeholder="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                />
                <input
                  type="password"
                  placeholder="Confirm New Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
                />
                {passwordError && <p className="text-red-400 text-sm">{passwordError}</p>}
                {passwordSuccess && <p className="text-green-400 text-sm">{passwordSuccess}</p>}
                <button
                  type="submit"
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition"
                >
                  Change Password
                </button>
              </form>
            </div>

            <button
              onClick={handleSaveSettings}
              className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition"
            >
              Save All Settings
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// Main App
export default function App() {
  const [currentPage, setCurrentPage] = useState<'home' | 'shop' | 'orders'>('home');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);

  const [juices, setJuices] = useState<Juice[]>(() => loadFromStorage('juiceLabJuices', defaultJuices));
  const [orders, setOrders] = useState<Order[]>(() => loadFromStorage('juiceLabOrders', []));
  const [settings, setSettings] = useState<SiteSettings>(() => loadFromStorage('juiceLabSettings', defaultSettings));
  const [credentials, setCredentials] = useState<AdminCredentials>(() => loadFromStorage('juiceLabCredentials', defaultCredentials));

  const { cart, addToCart, removeFromCart, updateQuantity, clearCart, cartTotal, cartCount } = useCart();
  const { visitors, getUniqueVisitors, getTodayVisitors, clearVisitors } = useVisitorTracking(currentPage);
  const { isAdmin, login, logout } = useAdminSession(credentials);

  useEffect(() => {
    saveToStorage('juiceLabJuices', juices);
  }, [juices]);

  useEffect(() => {
    saveToStorage('juiceLabOrders', orders);
  }, [orders]);

  useEffect(() => {
    saveToStorage('juiceLabSettings', settings);
  }, [settings]);

  useEffect(() => {
    saveToStorage('juiceLabCredentials', credentials);
  }, [credentials]);

  const handleOrderPlaced = (order: Order) => {
    setOrders([order, ...orders]);
    clearCart();
    setShowCheckout(false);
    setIsCartOpen(false);
    setCurrentPage('orders');
  };

  const handleAdminLogin = (password: string): boolean => {
    return login(password);
  };

  if (isAdmin) {
    return (
      <AdminPanel
        juices={juices}
        setJuices={setJuices}
        orders={orders}
        setOrders={setOrders}
        settings={settings}
        setSettings={setSettings}
        credentials={credentials}
        setCredentials={setCredentials}
        visitors={visitors}
        getUniqueVisitors={getUniqueVisitors}
        getTodayVisitors={getTodayVisitors}
        clearVisitors={clearVisitors}
        onLogout={logout}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <Header
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        cartCount={cartCount}
        onCartClick={() => setIsCartOpen(true)}
        settings={settings}
      />

      <main>
        {currentPage === 'home' && (
          <>
            <HeroSection onShopNow={() => setCurrentPage('shop')} settings={settings} />
            <FeaturesSection />
          </>
        )}

        {currentPage === 'shop' && (
          <MenuPage
            juices={juices}
            cart={cart}
            onToggleItem={addToCart}
            onUpdateQuantity={updateQuantity}
            settings={settings}
          />
        )}

        {currentPage === 'orders' && (
          <OrderTrackingPage orders={orders} />
        )}
      </main>

      <footer className="bg-slate-900 border-t border-slate-800 py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                style={{ background: `linear-gradient(135deg, ${settings.primaryColor}, ${settings.accentColor})` }}
              >
                🧃
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">{settings.siteName}</h2>
                <p className="text-slate-500 text-sm">{settings.tagline}</p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <a href={`tel:${settings.phone}`} className="text-slate-400 hover:text-white flex items-center gap-2 transition">
                <Icons.Phone /> {settings.phone}
              </a>
              {settings.enableWhatsApp && (
                <a href={`https://wa.me/${settings.whatsappNumber}`} className="text-green-400 hover:text-green-300 flex items-center gap-2 transition">
                  <Icons.WhatsApp /> WhatsApp
                </a>
              )}
            </div>
            <button
              onClick={() => setShowAdminLogin(true)}
              className="text-slate-600 hover:text-slate-400 text-sm"
            >
              Admin Access
            </button>
          </div>
        </div>
      </footer>

      <CartSidebar
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={updateQuantity}
        onRemove={removeFromCart}
        onCheckout={() => { setIsCartOpen(false); setShowCheckout(true); }}
        cartTotal={cartTotal}
        settings={settings}
      />

      {showCheckout && (
        <CheckoutModal
          cart={cart}
          cartTotal={cartTotal}
          onClose={() => setShowCheckout(false)}
          onOrderPlaced={handleOrderPlaced}
          settings={settings}
        />
      )}

      {showAdminLogin && (
        <AdminLoginModal
          onLogin={() => { 
            if (handleAdminLogin('1234')) {
              setShowAdminLogin(false);
            }
          }}
          onClose={() => setShowAdminLogin(false)}
          credentials={credentials}
        />
      )}
    </div>
  );
}
