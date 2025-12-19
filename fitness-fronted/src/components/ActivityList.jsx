import React, { useEffect, useState } from "react"; // React इम्पोर्ट करा
import { useNavigate } from "react-router-dom"; // react-router-dom वापरा
import { Card, CardContent, Grid, Typography } from '@mui/material';
import { getActivities } from "../services/api";

const ActivityList = () => {
  const [activities, setActivities] = useState([]);
  
  // १. चुकीचे: const Navigate = useNavigate 
  // बरोबर:
  const navigate = useNavigate(); 

  const fetchActivities = async () => {
    try {
      const response = await getActivities();
      setActivities(response.data);
    } catch (error) {
      console.error("Error fetching activities:", error);
    }
  }

  useEffect(() => {
    fetchActivities();
  }, []);

  return (
    <Grid container spacing={2}>
      {activities.map((activity) => (
        // २. Grid आयटममध्ये key आणि सिंटॅक्स दुरुस्त केला आहे
        <Grid item xs={12} sm={6} md={4} key={activity.id}> 
          <Card 
            sx={{ cursor: 'pointer', height: '100%' }}
            onClick={() => navigate(`/activities/${activity.id}`)}
          >
            <CardContent>
              <Typography variant='h6' gutterBottom>
                {activity.type}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Duration: {activity.duration} mins
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {/* ३. कॅपिटल 'C' ऐवजी तुमच्या मॉडेलनुसार नाव तपासा (सहसा caloriesBurned असते) */}
                Calories: {activity.caloriesBurned} 
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}

export default ActivityList;
