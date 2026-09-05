import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import RouteProtegee from './components/RouteProtegee';
import Login from './pages/Login';
import Taches from './pages/Taches';
import NouvelleTache from './pages/NouvelleTache';
import SuiviTemps from './pages/SuiviTemps';
import Dashboard from './pages/Dashboard';
import Organisation from './pages/Organisation';
import Equipe from './pages/Equipe';

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<Login />} />

                    <Route
                        path="/taches"
                        element={
                            <RouteProtegee>
                                <Taches />
                            </RouteProtegee>
                        }
                    />

                    <Route
                        path="/taches/creer"
                        element={
                            <RouteProtegee>
                                <NouvelleTache />
                            </RouteProtegee>
                        }
                    />

                    <Route
                        path="/temps"
                        element={
                            <RouteProtegee>
                                <SuiviTemps />
                            </RouteProtegee>
                        }
                    />

                    <Route
                         path='/'
                         element={
                            <RouteProtegee>
                                <Dashboard />
                            </RouteProtegee>
                         }
                         />

                         <Route
                                path="/organisation"
                                element={
                                    <RouteProtegee permission={['taches.voir_toutes', 'taches.voir_equipe']}>
                                        <Organisation />
                                    </RouteProtegee>
                                }
                            />
                            <Route
                                    path="/equipe"
                                    element={
                                        <RouteProtegee permission={['taches.voir_toutes', 'taches.voir_equipe']}>
                                            <Equipe />
                                        </RouteProtegee>
                                    }
                                />

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}