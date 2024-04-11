require('dotenv').config();

const axios = require('axios');
const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const sqlite3 = require("sqlite3").verbose();
const bcrypt = require('bcrypt');
const validator = require("email-validator");
const session = require('express-session');

const app = express();
const port = process.env.PORT || 3000;
const saltRounds = 10; // for bcrypt
const { User } = require('./models');

app.use(express.static(path.join(__dirname, '../../frontend/src/public')));
app.use(express.json());

let sql;


const db = new sqlite3.Database('./backend/src/test.db', sqlite3.OPEN_READWRITE, (err) => {
    if (err) {
        console.error(err.message);
    } else {
        console.log('Connected to the SQLite database.');
    }
});

db.serialize(() => {
    db.run("CREATE TABLE IF NOT EXISTS users (user_id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT UNIQUE, password TEXT, first_name TEXT, last_name TEXT, role TEXT)");
});

// Set EJS as templating engine
app.set('view engine', 'ejs');
// sets path of views folder
app.set('views', path.join(__dirname, '../../frontend/src/views'))
// body parser setup.
app.use(bodyParser.urlencoded({ extended: true }));

//Session setup
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false } // set to true when using HTTPS
  }));

app.get('/',
    (req, res) => {
        res.redirect('/login_page');
    });

// LOGIN PAGE
app.get('/login_page',
    (req, res) => {
        res.render('login_page');
    });

app.post('/login_page', (req, res) => {
    const { email, password } = req.body;
    sql = 'SELECT * FROM User WHERE email = ?';
    db.get(sql, [email], (err, user) => {
        if (err) {
            console.error(err.message);
            return res.status(500).send("An error occurred while checking login credentials.");
        }
        if (user) {
            // TEMPORARY CHANGE: Directly comparing plaintext passwords
            // TODO: Replace with bcrypt.compare after implementing password hashing
            if (password === user.password) {
                console.log("Authentication successful, redirecting to home page.");
                req.session.user = user;
                res.redirect("/home_page");
            } else {
                console.log("Authentication failed, rendering login page with error.");
                res.render('login_page', { errorMessage: 'Invalid Username or Password' });
            }
        } else {
            // No user found with that email address
            res.render('login_page', { errorMessage: 'Invalid Username or Password' });
        }
    });
});

app.get('/login_page_create_account',
    (req, res) => {
        res.redirect('create_account');
    });

// HOME PAGE
app.get('/home_page',
    (req, res) => {
        if(!req.session.user) {
            return res.redirect('/login_page');
        }
        res.render('home_page');
    });
app.post('/log_out',
    (req, res) => {
        req.session.destroy();
        res.redirect('/login_page');
    });


// CREATE ACCOUNT PAGE
app.get('/create_account',
    (req, res) => {
        res.render('create_account');
    });

    app.post('/create_account', async (req, res) => {
        const { email, password, first_name, last_name, role } = req.body;
        const email_is_valid = validator.validate(email);
    
        // Email validation
        if (!email_is_valid) {
            // Return error message to user
            return res.send("Please enter a valid email address.");
        }
    
        // Password length check
        if (password.length <= 5) {
            // Return error message to user
            return res.send("Password must be at 6 characters or more.");
        } else if (password.length > 64) {
            return res.send("Password must be 64 characters or less.")
        }
    
        try {
            // Check if email already exists
            const emailExists = await checkEmailExists(email);
            if (emailExists) {
                // Return error message to user
                return res.send("Email already in use.");
            }
    
            // Hash password
            //const hashedPassword = await bcrypt.hash(password, saltRounds);
            // TEMPORARY CHANGE: Store plain text password directly
            // TODO: Replace with hashed password before going into production
            const plainTextPassword = password; // Storing password in plain text
    
            // Insert new user into the database
            const sql = 'INSERT INTO User(email, password, first_name, last_name, role) VALUES (?, ?, ?, ?, ?)';
            await db.run(sql, [email, plainTextPassword, first_name, last_name, role]);
    
            // Redirect to login page after successful account creation
            res.redirect('/login_page');
        } catch (error) {
            console.error(error.message);
            res.send("An error occurred while creating your account. Please try again.");
        }
    });

// PROFILE PAGE
app.get('/profile_page', async (req, res) => {
    const user = req.session.user;

    // Check if user is logged in
    if (!user) {
        // If user is not logged in, redirect to login page
        return res.redirect('/login_page');
    }

    //debugging there is a user, it doesn't redirect to lgoin page

    // Retrieve user ID from user object
    const userId = user.id;
    // Query the database to get user data using the user ID
    const query = 'SELECT * FROM User WHERE id = ?';
    db.get(query, [userId], (error, user) => {
        if (error) {
            console.error('Error fetching user:', error);
            return res.status(500).send('Internal Server Error');
        }

        if (!user) {
            // Handle case when user is not found
            console.log('User not found');
            return res.status(404).send('User not found');
        }

        // User data retrieved successfully, render profile page with user data
        res.render('profile_page', { user });
    });
});

//FORECAST ENDPOINT
app.get('/forecast', async (req, res) => {
    const { lat, lon } = req.query;
    const apiKey = process.env.OPENWEATHER_API_KEY;

    try {
        const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=imperial`;
        const response = await axios.get(url);
        res.json(response.data);
    } catch (error) {
        console.error('Error fetching forecast data:', error);
        res.status(500).json({ error: error.message });
    }
});

// TRIP PLANNER
app.get('/trip_planner', (req, res) => {
    res.render('trip_planner');
});


// WEATHER PAGE
app.get('/weather_page', async (req, res) => {
    const cityName = req.query.city || 'Milwaukee'; // Use the city from query, else default to Milwaukee
    const apiKey = process.env.OPENWEATHER_API_KEY;

    try {
        const weatherResponse = await axios.get(`http://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cityName)}&appid=${apiKey}&units=imperial`);
        const weatherData = weatherResponse.data;

        // Extract latitude and longitude for the map centering
        const lat = weatherData.coord.lat;
        const lon = weatherData.coord.lon;

        res.render('weather_page', {
            weather: weatherData,
            lat: lat,
            lon: lon,
            zoomLevel: 10, // Can adjust zoom here
            weatherApiKey: apiKey,
            cityName: cityName 
        });
    } catch (error) {
        console.error(error);
        res.status(500).send("An error occurred while fetching the weather data.");
    }
});


    // Function to check if email already exists in the database
function checkEmailExists(email) {
    return new Promise((resolve, reject) => {
        const sql = 'SELECT email FROM User WHERE email = ?';
        db.get(sql, [email], (err, row) => {
            if (err) {
                reject(err);
            } else {
                resolve(row ? true : false);
            }
        });
    });
}

//DATABASE COMMANDS
/*GET USERS */
app.get('/users', (req, res) => {
    const sql = 'SELECT * FROM User';
    db.all(sql, [], (err, rows) => {
        if (err) {
            console.error(err.message);
            res.status(500).send("An error occurred while fetching users.");
            return;
        }
        res.json(rows); // Send all the User rows as JSON
    });
});

/*UPDATE USER */
app.post('/update_user', (req, res) => {
    const { id, email, first_name, last_name } = req.body; // Assume these come from a form submission
    const sql = 'UPDATE User SET email = ?, first_name = ?, last_name = ? WHERE id = ?';
    
    db.run(sql, [email, first_name, last_name, id], (err) => {
        if (err) {
            console.error(err.message);
            res.status(500).send("An error occurred while updating the user.");
            return;
        }
        res.send("User updated successfully.");
    });
});

app.post('/delete_user', (req, res) => {
    const { id } = req.body; // Get the ID from the request body
    const sql = 'DELETE FROM User WHERE id = ?';

    db.run(sql, [id], function(err) {
        if (err) {
            console.error(err.message);
            res.status(500).json({ success: false, message: "An error occurred while deleting the user." });
            return;
        }
        res.json({ success: true, message: "User deleted successfully.", deletedId: id });
    });
});





// Placeholder for an authentication check - replace with real auth check later
function isAdmin(req, res, next) {
    // TODO: Replace with real authentication and admin check
    const userIsAdmin = true; // This should be determined by auth system
    if (userIsAdmin) {
        next();
    } else {
        res.status(403).send("Access denied.");
    }
}

app.get('/user_management', isAdmin, (req, res) => {
    const sql = 'SELECT * FROM User';
    db.all(sql, [], (err, rows) => {
        if (err) {
            console.error(err.message);
            res.status(500).send("An error occurred while fetching users.");
            return;
        }
        // Render the user management dashboard with the list of users
        res.render('user_management', { users: rows });
    });
});

module.exports = app;