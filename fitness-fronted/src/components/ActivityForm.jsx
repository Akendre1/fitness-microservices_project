import { Box, Button, FormControl, InputLabel, MenuItem, Select, TextField } from '@mui/material'
import React, { useState } from 'react'
import { addActivity } from '../services/api';

const ActivityForm = ({ onActivityAdded }) => {
    const [activity, setActivity] = useState({
        type: "RUNNING", duration: '', caloriesBurned: '',
        addionalMetrics: {}
    });

    const handleSubmit = async (e) => {
        e.preventDefault(); // पेज रिलोड होण्यापासून रोखण्यासाठी
        try {
            // डेटा नंबरमध्ये पाठवणे चांगले असते
            await addActivity({
                ...activity,
                duration: Number(activity.duration),
                caloriesBurned: Number(activity.caloriesBurned)
            });

            // जर Parent कडून फंक्शन आले असेल तरच कॉल करा
            if (onActivityAdded) {
                onActivityAdded();
            }

            // फॉर्म रिसेट करा
            setActivity({
                type: "RUNNING", duration: '', caloriesBurned: '',
                addionalMetrics: {}
            });
        } catch (error) {
            console.error("Error adding activity:", error);
        }
    }

    return (
        <Box component="form" sx={{ mb: 2 }} onSubmit={handleSubmit}>
            <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Activity Type</InputLabel>
                <Select
                    value={activity.type}
                    onChange={(e) => setActivity({ ...activity, type: e.target.value })}
                >
                    <MenuItem value="RUNNING">Running</MenuItem>
                    <MenuItem value="WALKING">Walking</MenuItem>
                    <MenuItem value="CYCLING">Cycling</MenuItem>
                </Select>
            </FormControl>

            <TextField fullWidth label="Duration" type='number' sx={{ mb: 2 }}
                value={activity.duration}
                onChange={(e) => setActivity({ ...activity, duration: e.target.value })}
            />

            <TextField fullWidth label="Calories Burned" type='number' sx={{ mb: 2 }}
                value={activity.caloriesBurned}
                onChange={(e) => setActivity({ ...activity, caloriesBurned: e.target.value })}
            />

            <Button type='submit' variant='contained'>Add Activity</Button>
        </Box>
    );
}

export default ActivityForm;