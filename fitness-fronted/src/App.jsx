import { Box, Button, Typography } from "@mui/material"
import { useContext, useEffect, useState } from "react"
import { useDispatch } from "react-redux";
import { BrowserRouter as Router, Navigate, Route, Routes } from "react-router-dom"
import { setCredentials, logout as logoutAction } from "./store/authSlice"; // logoutAction नाव दिले
import { AuthContext } from "react-oauth2-code-pkce";
import ActivityDetail from "./components/ActivityDetail";
import ActivityForm from "./components/ActivityForm";
import ActivityList from "./components/ActivityList";

const ActivitiesPage = () => {
  const [refreshKey, setRefreshKey] = useState(0);

  return(
    <Box sx={{ p: 2 }}>
      <ActivityForm onActivityAdded={() => setRefreshKey(prev => prev + 1)}/>
      <Typography variant="h5" sx={{ my: 2 }}>Activity List</Typography>
      <ActivityList key={refreshKey} />
    </Box>
  );
}

function App() {
  const { token, tokenData, login, logOut } = useContext(AuthContext);
  const dispatch = useDispatch();

  const handleLogout = () => {
    logOut(); // Redux स्टेट साफ करा
  };

  useEffect(() => {
    if (token) {
      dispatch(setCredentials({ token, user: tokenData }));
    }
  }, [token, tokenData, dispatch]);

  return (
    <Router>
      {!token ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
          <Button variant="contained" size="large" onClick={() => login()}>LOGIN</Button>
        </Box>
      ) : (
        <Box sx={{ p: 2 }}>
          {/* LOGOUT बटण हे Routes च्या वर ठेवा म्हणजे ते सर्व पेजेसवर दिसेल */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, pb: 2, borderBottom: '1px solid #ddd' }}>
            <Typography variant="h4">Fitness Tracker</Typography>
            <Button variant="contained" color="error" onClick={handleLogout}>
              LOGOUT
            </Button>
          </Box>

          <Routes>
            <Route path="/activities" element={<ActivitiesPage/>}/>
            <Route path="/activities/:id" element={<ActivityDetail/>}/>
            <Route path="/" element={<Navigate to="/activities" replace/>}/>
          </Routes>
        </Box>
      )}
    </Router>
  );
}

export default App;