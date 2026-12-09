import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminLayout } from '../features/admin/components/AdminLayout'
import { AdminDashboardPage } from '../features/admin/pages/AdminDashboardPage'
import { AdminOrdersPage } from '../features/admin/pages/AdminOrdersPage'
import { AdminProductsPage } from '../features/admin/pages/AdminProductsPage'
import { ProductCreatePage } from '../features/admin/pages/ProductCreatePage'
import { ProductEditPage } from '../features/admin/pages/ProductEditPage'
import { RequireAdmin, RequireAuth } from '../features/auth/components/RequireAuth'
import { AccountPage } from '../features/auth/pages/AccountPage'
import { LoginPage } from '../features/auth/pages/LoginPage'
import { RegisterPage } from '../features/auth/pages/RegisterPage'
import { CartPage } from '../features/cart/pages/CartPage'
import { ProductPage } from '../features/catalog/pages/ProductPage'
import { CheckoutPage } from '../features/orders/pages/CheckoutPage'
import { OrderPage } from '../features/orders/pages/OrderPage'
import { OrdersPage } from '../features/orders/pages/OrdersPage'
import { LibraryPage } from '../features/library/pages/LibraryPage'
import { HomePage } from './HomePage'
import { StoreLayout } from './StoreLayout'

export function AppRouter() {
  return (
    <Routes>
      <Route element={<StoreLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/producto/:productId" element={<ProductPage />} />
        <Route path="/carrito" element={<CartPage />} />
        <Route path="/vistos" element={<LibraryPage list="recent" />} />
        <Route path="/favoritos" element={<LibraryPage list="favorites" />} />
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
      </Route>
      <Route element={<RequireAdmin />}>
        <Route element={<AdminLayout />}>
          <Route path="/panel" element={<Navigate replace to="/panel/metricas" />} />
          <Route path="/panel/metricas" element={<AdminDashboardPage />} />
          <Route path="/panel/productos" element={<AdminProductsPage />} />
          <Route path="/panel/productos/nuevo" element={<ProductCreatePage />} />
          <Route path="/panel/productos/:productId/editar" element={<ProductEditPage />} />
          <Route path="/panel/ordenes" element={<AdminOrdersPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
