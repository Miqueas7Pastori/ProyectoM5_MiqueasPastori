import { DropDeletedSavedProducts } from '../features/library/components/DropDeletedSavedProducts'
import { AppRouter } from './router'

export function App() {
  return (
    <>
      <DropDeletedSavedProducts />
      <AppRouter />
    </>
  )
}
