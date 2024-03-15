// Load .env.test file
require('dotenv').config({ path: '.env.test' });

// Import required modules
const chai = require('chai');
const chaiHttp = require('chai-http');
const app = require('../src/server');
const sqlite3 = require('sqlite3').verbose(); 
const cheerio = require('cheerio'); 
const { exec } = require('child_process');

// Configure Chai
chai.should();
chai.use(chaiHttp);
const expect = chai.expect;

// Define test suite for server functionality
describe('Server', () => {
    let agent = chai.request.agent(app);
    let db;

    // Set up a mock database with test users before each test
    beforeEach((done) => {
        db = new sqlite3.Database(':memory:');
        db.serialize(() => {
            db.run('CREATE TABLE User (id INTEGER PRIMARY KEY, email TEXT, password TEXT, first_name TEXT, last_name TEXT, role TEXT)');
            db.run('INSERT INTO User (email, password, first_name, last_name, role) VALUES (?, ?, ?, ?, ?)', ['admin@admin.com', 'admin', 'Admin', 'User', 'admin']);
        });
        // Begin a transaction
        db.run('BEGIN', () => {
            done();
        });
    });

    // Roll back the transaction after each test
    afterEach((done) => {
        // Roll back the transaction
        db.run('ROLLBACK', () => {
            // Close the database connection
            db.close(() => {
                done();
            });
        });
    });

    // Test session creation and redirection to login page
    describe('Session', () => {
        it('should create a session and redirect to login page', (done) => {
            agent
                .get('/')
                .end((err, res) => {
                    res.should.have.status(200);
                    res.should.redirectTo(/\/login_page$/);
                    done();
                });
        });
    });

    // Test login functionality
    describe('Login', () => {
        // Test successful login
        it('should login successfully and redirect to home page', (done) => {
            agent
                .post('/login_page')
                .send({ email: 'admin@admin.com', password: 'admin' })
                .end((err, res) => {
                    res.should.have.status(200);
                    res.should.redirectTo(/\/home_page$/);
                    done();
                });
        });

        // Test login with invalid username/email
        it('should fail login with invalid username/email', (done) => {
            agent
                .post('/login_page')
                .send({ email: 'nonexistent@example.com', password: 'invalid' })
                .end((err, res) => {
                    res.should.have.status(200);
                    res.text.should.include('Invalid Username or Password');
                    done();
                });
        });

        // Test login with invalid password
        it('should fail login with invalid password', (done) => {
            agent
                .post('/login_page')
                .send({ email: 'admin@admin.com', password: 'wrongpassword' })
                .end((err, res) => {
                    res.should.have.status(200);
                    res.text.should.include('Invalid Username or Password');
                    done();
                });
        });
    });

    // Test logout functionality
    describe('Logout', () => {
        // Test logout and redirection to login page
        it('should logout and redirect to login page', (done) => {
            agent
                .post('/log_out')
                .end((err, res) => {
                    res.should.have.status(200);
                    res.should.redirectTo(/\/login_page$/);
                    done();
                });
        });

        // Test session destruction on logout
        it('should destroy session on logout', (done) => {
            chai.request(app)
                .get('/home_page')
                .end((err, response) => {
                    response.should.have.status(200);
                    response.should.redirectTo(/\/login_page$/);
                    done();
                });
        });
    });

    // Test create account functionality
    describe('Create Account', () => {
        // Test successful account creation
        it('should create account successfully and redirect to login page', (done) => {
            chai.request(app)
                .post('/create_account')
                .send({ email: 'test@example.com', password: 'testpassword', first_name: 'Test', last_name: 'User', role: 'user' })
                .end((err, response) => {
                    response.should.have.status(200);
                    response.should.redirectTo(/\/login_page$/);
                    // Check if user exists in the database
                    db.run('COMMIT', () => {
                        // Check if user exists in the database
                        db.get('SELECT * FROM User WHERE email = ?', ['test@example.com'], (err, row) => {
                            chai.expect(row).to.exist;
                            done();
                        });
                    });
                });
        });

        // Test account creation with invalid email
        it('should not create account for invalid email', (done) => {
            chai.request(app)
                .post('/create_account')
                .send({ email: 'invalidemail', password: 'testpassword', first_name: 'Test', last_name: 'User', role: 'user' })
                .end((err, response) => {
                    response.should.have.status(200);
                    response.text.should.include('Please enter a valid email address.');
                    // Check if user does not exist in the database
                    db.get('SELECT * FROM User WHERE email = ?', ['invalidemail'], (err, row) => {
                        chai.expect(row).to.not.exist;
                        done();
                    });
                });
        });
    });

    // Test user management page access by admin
    describe('User Management Page Access', () => {
        // Test rendering user management page for admin
        it('should render user management page for admin', (done) => {
            agent
                .get('/user_management')
                .end((err, res) => {
                    res.should.have.status(200);
                    res.text.should.include('User Management Dashboard');
                    done();
                });
        });

        // Additional tests for non-admin access...
    });

    // Test trip planner page rendering
    describe('Trip Planner Page', () => {
        // Test rendering trip planner page
        it('should render trip planner page', (done) => {
            chai.request(app)
                .get('/trip_planner')
                .end((err, response) => {
                    response.should.have.status(200);
                    response.text.should.include('Trip Planner');
                    done();
                });
        });
    });

    // Test weather page rendering
    describe('Weather Page', () => {
        // Test rendering weather page with correct data
        it('should render weather page with correct data', (done) => {
            chai.request(app)
                .get('/weather_page')
                .end((err, response) => {
                    response.should.have.status(200);
                    response.should.be.html;
    
                    // Load the HTML response using cheerio
                    const $ = cheerio.load(response.text);
    
                    // Extract values from the HTML
                    const cityName = $('#city').attr('value');
                    const temperature = $('.weather-info p:nth-child(2)').text().trim().split(': ')[1].replace('°F', '');
                    const feelsLike = $('.weather-info p:nth-child(3)').text().trim().split(': ')[1].replace('°F', '');
                    const humidity = $('.weather-info p:nth-child(4)').text().trim().split(': ')[1].replace('%', '');
                    const rainText = $('.weather-info p:nth-child(5)').text().trim().split(': ')[1];
                    const rain = rainText.includes('mm') ? parseFloat(rainText.replace('mm', '')) : 0;
                    const description = $('.weather-info p:nth-child(6)').text().trim().split(': ')[1];
    
                    // Check if the required attributes are present and have correct values
                    expect(cityName).to.exist;
                    expect(temperature).to.exist;
                    expect(feelsLike).to.exist;
                    expect(humidity).to.exist;
                    expect(rain).to.exist;
                    expect(description).to.exist;
    
                    // Optionally, you can check for specific values of the extracted attributes
    
                    done();
                });
        });
    });

    // Add more tests as needed for other routes and functionality

    // Shut down the server when all tests are finished
    after(function () {
        // Stop the server
        exec('taskkill /F /IM node.exe', (error, stdout, stderr) => {
            if (error) {
                console.error(`Error stopping server: ${error.message}`);
                return;
            }
            if (stderr) {
                console.error(`Error stopping server: ${stderr}`);
                return;
            }
            console.log('Server stopped successfully.');
        });

        // Exit the Node.js process
        process.exit(0);
    });
});
