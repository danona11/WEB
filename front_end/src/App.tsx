import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import LoginPage from './pages/publicPages/LoginPage';
import SignUpPage from './pages/publicPages/SignUpPage';
import PageNotFound from './pages/publicPages/PageNotFound';
import ProductsPage from './pages/products/ProductsPage';
import CartPage from './pages/cart/CartPage';
import ProtectedRoutes from './context/ProtectedRoutes';
import ManageUsersPage from './pages/AdminPages/manageUsers/ManageUsersPage';
import ManageProductsPage from './pages/AdminPages/manageProducts/ManageProductsPage';
import NavBar from './components/NavBar';
import LoginPopup from "./components/popups/LoginPopup";
import ReceipsPage from "./pages/receipts/ReceipsPage"
import { SnackBar } from "./components/AlertSnackBar"
import ProductDetailsPage from "./pages/productDetails/ProductDetailsPage";

function NavbarLayout() {
    return ( 
        <>
            <NavBar />
            <div style={{ padding: '20px' }}>
                <Outlet /> 
            </div>
        </>
    )
}

export default function App() {

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/" element={<LoginPage />} />
                <Route path="/signUp" element={<SignUpPage />} />

    {
        //protected admin routes only accessible to users with admin permissions:
    }               
                <Route element={<NavbarLayout/>}>   {/*navbar will apear in all of the protectedRoutes*/}

                    <Route  path="/manageUsers" element={
                        <ProtectedRoutes isAdminRoute={true}>
                            <ManageUsersPage />
                        </ProtectedRoutes>
                    }/>
                    
                    <Route path="/manageProducts" element={
                        <ProtectedRoutes isAdminRoute={true}>
                            <ManageProductsPage />
                        </ProtectedRoutes>
                    }/>   
    {
        //protected non-admin routes accessible to all users who logged in:
    }
                    <Route path="/cart" element={
                        <ProtectedRoutes isAdminRoute={false}>
                            <CartPage />
                        </ProtectedRoutes>
                    }/>

                    <Route path="/products" element={
                        <ProtectedRoutes isAdminRoute={false}>
                            <ProductsPage />
                        </ProtectedRoutes>
                    }/>

                    <Route path="/products/:id" element={
                        <ProtectedRoutes isAdminRoute={false}>
                            <ProductDetailsPage />
                        </ProtectedRoutes>
                    }/>

                    <Route path="/receipts" element={
                        <ProtectedRoutes isAdminRoute={false}>
                            <ReceipsPage />
                        </ProtectedRoutes>
                    }/>
                    

                </Route>
                
                <Route path="*" element={<PageNotFound />} />   
            </Routes>

            {/* global routes: work from any wher in the app*/}
            <LoginPopup />
            <SnackBar/>
        </BrowserRouter>
    );
}
