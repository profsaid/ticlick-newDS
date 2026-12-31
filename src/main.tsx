import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import '@fontsource/poppins/latin-400.css'; import '@fontsource/poppins/latin-400-italic.css'; import '@fontsource/poppins/latin-500.css'; import '@fontsource/poppins/latin-600.css'; import '@fontsource/poppins/latin-700.css'
import './index.css'
import { Store } from './store'
import { Toasts } from './ui'
import { Shell, More, NotifPage, L } from './shell'
import { Home } from './pages/home'
import { Form } from './pages/application'
import { Programs, ProgramDetails } from './pages/programs'
import { Appointments } from './pages/appointments'
import { Payments, Invoice } from './pages/payments'
import { CV } from './pages/cv'
import { Settings } from './pages/settings'
import { Auth, Login, Register, CodeStep, Reset, NewPassword } from './pages/auth'
import { States } from './pages/states'
import { Phone, usePhone, follow } from './phone'
follow()
const App = () => <Store><Toasts><BrowserRouter><Routes>
  <Route path="/levntura-eg"><Route element={<Auth />}><Route path="login" element={<Login />} /><Route path="register" element={<Register />} /><Route path="register/otp" element={<CodeStep />} /><Route path="reset-password" element={<Reset />} /><Route path="reset-password/otp" element={<CodeStep reset />} /><Route path="new-password" element={<NewPassword />} /></Route>
    <Route path="states" element={<States />} /><Route path="my-programs/:sid/program-form/sections/:sec" element={<Form />} />
    <Route element={<Shell />}><Route path="home" element={<Home />} /><Route path="programs" element={<Programs />} /><Route path="programs/:id" element={<ProgramDetails />} /><Route path="appointments" element={<Appointments />} /><Route path="invoices" element={<Payments />} /><Route path="payments" element={<Navigate to={L('invoices')} replace />} /><Route path="invoices/:id" element={<Invoice />} /><Route path="cv-builder" element={<CV />} /><Route path="settings" element={<Settings />} /><Route path="more" element={<More />} /><Route path="notifications" element={<NotifPage />} /></Route></Route>
  <Route path="*" element={<Navigate to={L('home')} replace />} /></Routes></BrowserRouter></Toasts></Store>
const Root = () => usePhone() ? <Phone /> : <App />
createRoot(document.getElementById('root')!).render(<Root />)
