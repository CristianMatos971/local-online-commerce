import { Toaster } from "react-hot-toast"
import { AppRouter } from "./router"

function App() {
  return (
    <>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#333',
            color: '#fff',
          },
        }}
      />

      <AppRouter />

    </>
  )
}

export default App
