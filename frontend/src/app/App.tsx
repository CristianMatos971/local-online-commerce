import { AppRouter } from "./router"
import { useEffect } from "react"
import { useLocation } from "react-router-dom"
import { Toaster, toast } from "react-hot-toast"

function App() {
  const location = useLocation();

  useEffect(() => {
    toast.dismiss();
    toast.remove();
  }, [location.pathname]);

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
