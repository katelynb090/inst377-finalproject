const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const dotenv = require('dotenv');

const app = express();
const port = process.env.PORT || 3000;
dotenv.config();

app.use(bodyParser.json());
app.use(express.static(__dirname + '/public'));

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

app.get('/', (req, res) => {
  res.sendFile('Customers.html', { root: __dirname + '/public'});
});

app.get('/about', (req, res) => {
    res.sendFile('About.html', { root: __dirname + '/public' });
});

app.get('/help', (req, res) => {
    res.sendFile('Help.html', { root: __dirname + '/public' });
});


app.get('/sample-users', async (req, res) => {
    const { data, error } = await supabase
        .from('sample_users')
        .select('*');

    if (error) {
        console.error('Sample user error:', error);
        return res.status(500).json({ message: 'Could not retrieve sample users.' });
    }

    res.json(data);
});

app.post('/predictions', async (req, res) => {
    const {
        gender,
        age,
        hypertension,
        heart_disease,
        smoking_history,
        bmi,
        hba1c_level,
        blood_glucose_level,
        prediction_result
    } = req.body;

    const { data, error } = await supabase
        .from('predictions')
        .insert([{
            gender,
            age,
            hypertension,
            heart_disease,
            smoking_history,
            bmi,
            hba1c_level,
            blood_glucose_level,
            prediction_result
        }])

    if (error) {
        console.error('Prediction save error:', error);
        return res.status(500).json({ message: 'Could not save prediction.' });
    }

    res.status(201).json({message: 'Prediction information saved successfully.'
});
});


app.get('/location', async (req, res) => {
    try {
        const apiKey = process.env.IPSTACK_API_KEY;

        if (!apiKey) {
            return res.status(500).json({
                message: 'IPStack API key is missing.'
            });
        }

        const forwardedFor = req.headers['x-forwarded-for'];
        let visitorIP = forwardedFor
            ? forwardedFor.split(',')[0].trim()
            : req.socket.remoteAddress;

        const isLocalIP =
            !visitorIP ||
            visitorIP === '::1' ||
            visitorIP === '127.0.0.1' ||
            visitorIP.startsWith('::ffff:127.');

        const endpoint = isLocalIP
            ? `http://api.ipstack.com/check?access_key=${apiKey}`
            : `http://api.ipstack.com/${visitorIP}?access_key=${apiKey}`;

        const response = await fetch(endpoint);
        const locationData = await response.json();

        if (!response.ok || locationData.error) {
            console.error('IPStack error:', locationData);
            return res.status(502).json({
                message: 'Could not retrieve location information.'
            });
        }

        res.json({
            city: locationData.city,
            region: locationData.region_name,
            country: locationData.country_name,
            ip: locationData.ip
        });

    } catch (error) {
        console.error('Location lookup error:', error);
        res.status(500).json({
            message: 'An error occurred while retrieving location.'
        });
    }
});

app.listen(port, () => {
    console.log(`App is available on port: ${port}`);
});