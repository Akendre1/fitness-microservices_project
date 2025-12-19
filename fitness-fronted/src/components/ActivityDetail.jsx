import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Card, CardContent, Typography, Button, Divider, CircularProgress, Alert } from '@mui/material';
import { getActivityById, getActivitiesDetail } from '../services/api';

const ActivityDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [activity, setActivity] = useState(null);
    const [recommendation, setRecommendation] = useState(null);
    const [loading, setLoading] = useState(true);
    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        const fetchAllData = async () => {
            try {
                // १. मूळ ॲक्टिव्हिटी मिळवा
                const activityRes = await getActivityById(id);
                setActivity(activityRes.data);

                // २. AI शिफारस मिळवा (Retry लॉजिकसह)
                const fetchAI = async () => {
                    try {
                        const aiRes = await getActivitiesDetail(id);
                        if (aiRes.data && aiRes.data.recommendation) {
                            setRecommendation(aiRes.data);
                            setLoading(false);
                        } else {
                            throw new Error("Data not ready");
                        }
                    } catch (err) {
                        // डेटाबेसमध्ये डेटा सेव्ह व्हायला वेळ लागतो, म्हणून १० वेळा प्रयत्न करा
                        if (retryCount < 10) {
                            console.log(`AI डेटा शोधत आहे... प्रयत्न: ${retryCount + 1}`);
                            setTimeout(() => setRetryCount(prev => prev + 1), 3000);
                        } else {
                            setLoading(false);
                        }
                    }
                };
                fetchAI();
            } catch (err) {
                console.error("Fetch Error:", err);
                setLoading(false);
            }
        };

        if (id) fetchAllData();
    }, [id, retryCount]);

    if (loading) return (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 10 }}>
            <CircularProgress color="secondary" />
            <Typography sx={{ mt: 2 }}>AI विश्लेषण तयार होत आहे, कृपया थांबा... ({retryCount}/10)</Typography>
        </Box>
    );

    if (!activity) return <Alert severity="error">Activity माहिती मिळाली नाही.</Alert>;

    return (
        <Box sx={{ p: 3, maxWidth: 800, mx: 'auto' }}>
            <Button variant="contained" onClick={() => navigate(-1)} sx={{ mb: 3 }}>BACK</Button>

            <Card sx={{ mb: 3, boxShadow: 3 }}>
                <CardContent>
                    <Typography variant="h5" color="primary" gutterBottom sx={{ fontWeight: 'bold' }}>Activity Summary</Typography>
                    <Divider sx={{ mb: 2 }} />
                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
                        <Typography><strong>Type:</strong> {activity.type}</Typography>
                        <Typography><strong>Duration:</strong> {activity.duration} mins</Typography>
                        <Typography><strong>Calories:</strong> {activity.caloriesBurned}</Typography>
                        <Typography><strong>Date:</strong> {new Date(activity.createdAt).toLocaleDateString()}</Typography>
                    </Box>
                </CardContent>
            </Card>

            {recommendation ? (
                <Card sx={{ borderLeft: '10px solid #9c27b0', bgcolor: '#fdf7ff', boxShadow: 5, borderRadius: 2 }}>
                    <CardContent>
                        <Typography variant="h5" color="secondary" gutterBottom sx={{ fontWeight: 'bold' }}>✨ AI Health Insights</Typography>
                        <Divider sx={{ mb: 2 }} />
                        
                        {/* बॅकएंडमधील 'recommendation' फील्ड दाखवणे */}
                        <Typography variant="body1" sx={{ whiteSpace: 'pre-line', lineHeight: 1.7, color: '#333', fontSize: '1.1rem' }}>
                            {recommendation.recommendation}
                        </Typography>

                        {/* Improvements दाखवणे */}
                        {recommendation.improvements?.length > 0 && (
                            <Box sx={{ mt: 3 }}>
                                <Typography variant="h6" color="primary">Actionable Steps:</Typography>
                                {recommendation.improvements.map((imp, i) => (
                                    <Typography key={i} sx={{ mt: 1, p: 1, bgcolor: '#fff', borderRadius: 1, border: '1px solid #eee' }}>
                                        ✅ {imp}
                                    </Typography>
                                ))}
                            </Box>
                        )}
                    </CardContent>
                </Card>
            ) : (
                <Alert severity="info">या ॲक्टिव्हिटीसाठी AI विश्लेषण अजून उपलब्ध नाही. काही सेकंदात रिफ्रेश होईल.</Alert>
            )}
        </Box>
    );
};

export default ActivityDetail;