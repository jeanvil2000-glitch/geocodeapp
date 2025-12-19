const express = require('express');
const app = express();

// Middleware to parse JSON requests
app.use(express.json());

// Enable CORS for cross-origin requests - SIMPLIFIED VERSION
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    
    // Handle preflight requests
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

// Store the last received location (in-memory storage)
let lastLocation = null;

// Health check route - homepage
app.get('/', (req, res) => {
    res.json({
        message: '📍 Location Server is running!',
        endpoints: {
            'GET /': 'This information page',
            'GET /location': 'Get information about the location endpoint',
            'POST /location': 'Send location data (latitude, longitude)',
            'GET /last-location': 'Get the last received location data'
        },
        usage: {
            post_location: {
                method: 'POST',
                url: 'http://localhost:3000/location',
                headers: { 'Content-Type': 'application/json' },
                body: { latitude: 37.7749, longitude: -122.4194 }
            }
        }
    });
});

// GET /location - Information about the endpoint
app.get('/location', (req, res) => {
    res.json({
        message: 'This endpoint accepts POST requests with location data',
        description: 'Send your GPS coordinates to this endpoint',
        method: 'POST',
        required_parameters: {
            latitude: 'number (e.g., 37.7749)',
            longitude: 'number (e.g., -122.4194)'
        },
        example_request: {
            method: 'POST',
            url: 'http://localhost:3000/location',
            headers: { 
                'Content-Type': 'application/json'
            },
            body: {
                latitude: 37.7749,
                longitude: -122.4194
            }
        },
        example_curl: `curl -X POST http://localhost:3000/location -H "Content-Type: application/json" -d '{"latitude": 37.7749, "longitude": -122.4194}'`
    });
});

// GET /last-location - Retrieve the last received location
app.get('/last-location', (req, res) => {
    if (lastLocation) {
        res.json({
            status: 'success',
            message: 'Last received location',
            data: lastLocation,
            received_at: lastLocation.timestamp,
            time_ago: lastLocation.timestamp ? 
                `${Math.round((Date.now() - new Date(lastLocation.timestamp).getTime()) / 1000)} seconds ago` 
                : 'Unknown'
        });
    } else {
        res.json({
            status: 'empty',
            message: 'No location data received yet',
            data: null
        });
    }
});

// POST /location - Handle incoming location data
app.post('/location', (req, res) => {
    const { latitude, longitude } = req.body;
    
    // Validate required parameters
    if (latitude === undefined || longitude === undefined) {
        return res.status(400).json({
            status: 'error',
            message: 'Missing required parameters: latitude and longitude',
            received: req.body
        });
    }
    
    if (typeof latitude !== 'number' || typeof longitude !== 'number') {
        return res.status(400).json({
            status: 'error',
            message: 'Latitude and longitude must be numbers',
            received: {
                latitude: typeof latitude,
                longitude: typeof longitude
            }
        });
    }
    
    // Store the location with timestamp
    lastLocation = {
        latitude: latitude,
        longitude: longitude,
        timestamp: new Date().toISOString(),
        receivedAt: new Date().toLocaleString()
    };
    
    console.log('=== 📍 LOCATION RECEIVED ===');
    console.log('Latitude:', latitude);
    console.log('Longitude:', longitude);
    console.log('Timestamp:', lastLocation.timestamp);
    console.log('============================');
    
    // Send success response
    res.json({
        status: 'success',
        message: 'Location received successfully',
        data: {
            latitude: latitude,
            longitude: longitude,
            timestamp: lastLocation.timestamp
        },
        server_info: {
            received_at: lastLocation.receivedAt,
            endpoints: {
                view_last_location: 'GET /last-location'
            }
        }
    });
});

// Handle preflight requests for specific routes
app.options('/location', (req, res) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Content-Length, X-Requested-With');
    res.sendStatus(200);
});

app.options('/last-location', (req, res) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Content-Length, X-Requested-With');
    res.sendStatus(200);
});

// 404 handler for undefined routes
app.use((req, res) => {
    res.status(404).json({
        status: 'error',
        message: 'Endpoint not found',
        requested_url: req.originalUrl,
        available_endpoints: [
            'GET  /',
            'GET  /location',
            'POST /location',
            'GET  /last-location'
        ]
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Server Error:', err);
    res.status(500).json({
        status: 'error',
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
    });
});

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`
📍 Location Server is running!
🌐 Server URL: http://localhost:${PORT}
📡 Available endpoints:
   GET  /              - Server information
   GET  /location      - Endpoint documentation
   POST /location      - Send location data
   GET  /last-location - View last received location

🚀 Ready to receive location data!
`);
});

module.exports = app;