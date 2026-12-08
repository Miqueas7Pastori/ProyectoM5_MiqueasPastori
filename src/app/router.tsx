import { Route, Routes } from 'react-router-dom'
import { PanelPage } from '../features/admin/pages/PanelPage'
import { RequireAdmin, RequireAuth } from '../features/auth/components/RequireAuth'
import { AccountPage } from '../features/auth/pages/AccountPage'
import { LoginPage } from '../features/auth/pages/LoginPage'
import { RegisterPage } from '../features/auth/pages/RegisterPage'
import { CartPage } from '../features/cart/pages/CartPage'
import { ProductPage } from '../features/catalog/pages/ProductPage'
import { CheckoutPage } from '../features/orders/pages/CheckoutPage'
import { OrderPage } from '../features/orders/pages/OrderPage'
import { OrdersPage } from '../features/orders/pages/OrdersPage'
import { HomePage } from './HomePage'
import { StoreLayout } from './StoreLayout'

export function AppRouter() {
  return (
    <Routes>
      <Route element={<StoreLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/producto/:productId" element={<ProductPage />} />
        <Route path="/carrito" element={<CartPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegisterPage />} />
        <Route element={<RequireAuth />}>
          <Route path="/cuenta" element={<AccountPage />} />
        </Route>
        <Route element={<RequireAuth notice="Ingresá para revisar la compra." />}>
          <Route path="/checkout" element={<CheckoutPage />} />
        </Route>
        <Route element={<RequireAuth notice="Ingresá para ver tus órdenes." />}>
          <Route path="/ordenes" element={<OrdersPage />} />
          <Route path="/ordenes/:orderId" element={<OrderPage />} />
        </Route>
        <Route element={<RequireAdmin />}>
          <Route path="/panel" element={<PanelPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
