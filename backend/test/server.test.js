const chai = require('chai');
const chaiHttp = require('chai-http');
const server = require('../src/server'); 

chai.should();
chai.use(chaiHttp);

describe('Server', () => {
    let agent = chai.request.agent(server);

    // Test for login and session tracking
    describe('POST /login_page', () => {
        it('should login and maintain the session in subsequent requests', (done) => {
            agent
                .post('/login_page')
                .send({ email: 'admin@admin.com', password: 'admin' })
                .end((err, res) => {
                    res.should.have.status(200);
                    res.should.redirectTo(/\/home_page$/);
                    done();
                });
        });
    
        it('should maintain the session in subsequent requests', (done) => {
            agent
                .get('/home_page')
                .end((err, res) => {
                    res.should.have.status(200);
                    done();
                });
        });
    });
    // Test for home page
    describe('GET /home_page', () => {
        it('It should GET the home page', (done) => {
            chai.request(server)
                .get('/home_page')
                .end((err, response) => {
                    response.should.have.status(200);
                    done();
                });
        });
    });

    // Test for login page
    describe('GET /login_page', () => {
        it('It should GET the login page', (done) => {
            chai.request(server)
                .get('/login_page')
                .end((err, response) => {
                    response.should.have.status(200);
                    done();
                });
        });
    });

    // Test for create account page
    describe('GET /create_account', () => {
        it('It should GET the create account page', (done) => {
            chai.request(server)
                .get('/create_account')
                .end((err, response) => {
                    response.should.have.status(200);
                    done();
                });
        });
    });

    // Test for users
    describe('GET /users', () => {
        it('It should GET all users', (done) => {
            chai.request(server)
                .get('/users')
                .end((err, response) => {
                    response.should.have.status(200);
                    response.body.should.be.a('array');
                    done();
                });
        });
    });

    // Add more tests as needed for other routes and functionality
});