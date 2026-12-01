import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CartDrawer } from './components/layout/CartDrawer';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { Account } from './pages/Account';
import { Checkout } from './pages/Checkout';
import { Home } from './pages/Home';
import { InstitutionalPage } from './pages/InstitutionalPage';
import { Login } from './pages/Login';
import { OrderConfirmation } from './pages/OrderConfirmation';
import { ProductDetail } from './pages/ProductDetail';

/**
 * Componente raiz da aplicação ELLENGANTE.
 * Orquestra provedores globais (AuthProvider e CartProvider), shell fixo (Header, CartDrawer, Footer)
 * e todas as rotas públicas e protegidas da loja.
 */

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <div className="flex min-h-screen flex-col bg-[#FAFAFA] text-[#111111]">
            <Header />

            <main className="flex-1">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/produto/:slug" element={<ProductDetail />} />
                <Route path="/login" element={<Login />} />
                <Route
                  path="/minha-conta"
                  element={
                    <ProtectedRoute>
                      <Account />
                    </ProtectedRoute>
                  }
                />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/pedido/:orderId" element={<OrderConfirmation />} />
                <Route path="/institucional/:topic" element={<InstitutionalPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>

            <Footer />
            <CartDrawer />
          </div>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
