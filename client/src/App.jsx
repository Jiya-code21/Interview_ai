import { RouterProvider }  from "react-router"
import {router} from "./app.routes.jsx"
import { AuthProvider } from "./features/auth/auth.context.jsx"
import { InterviewProvider } from "./features/auth/interview/pages/interview.context.jsx"

// ✅ NEW IMPORT
import { GoogleOAuthProvider } from '@react-oauth/google'

function App() {

  return (
    // ✅ SABSE OUTER WRAPPER
<GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>

      <AuthProvider>
        <InterviewProvider>
          <RouterProvider router={router}/>
        </InterviewProvider>
      </AuthProvider>

    </GoogleOAuthProvider>
  )
}

export default App