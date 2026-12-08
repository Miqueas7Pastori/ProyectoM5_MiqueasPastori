export const PAYMENT_SIMULATION_MS = 700

export function simulatePayment(): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, PAYMENT_SIMULATION_MS)
  })
}
