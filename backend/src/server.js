const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const app = express();
const port = process.env.PORT || 3000;
const validator = require("email-validator");



let sql;
const sqlite3 = require("sqlite3").verbose()

const db = new sqlite3.Database('./test.db', sqlite3.OPEN_READWRITE, err => {
    if (err) return console.error(err.message);
});

// creating table in db. (if they already exist, then it throws an error.
// sql = 'CREATE TABLE User(id INTEGER PRIMARY KEY , email, password, first_name, last_name, role)';
// sql = 'CREATE TABLE Location(id INTEGER PRIMARY KEY , country, city, state, time_zone)';
// sql = 'CREATE TABLE Weather(date_time, temperature, precipitation_chance, uv_index)';

// deleting table in db.
// db.run('DROP TABLE User');




// app.use(express.static(path.join(__dirname, '../../frontend/src')));

// Set EJS as templating engine
app.set('view engine', 'ejs');
// sets path of views folder
app.set('views', path.join(__dirname, '../../frontend/src/views'))
// body parser setup.
app.use(bodyParser.urlencoded({ extended: true }));



app.get('/',
    (req, res) => {
        res.redirect('/login_page');
    });

// LOGIN PAGE
app.get('/login_page',
    (req, res) => {
        res.render('login_page');
    });

app.post('/login_page',
    (req, res) => {
        // check database stuff
        const {email, password} = req.body;
        let query_found = false;
        // query the database to check for valid email and password.
        sql = 'SELECT * FROM User';
        db.all(sql, [], (err, rows) => {
            if (err) return console.error(err.message);
            rows.forEach(row => {
                if(row.email == email && row.password == password) {
                    //console.log(row.email);
                   // console.log(email);
                    //console.log(row.password);
                    //console.log(password);
                   // console.log(row);

                    //console.log( "hi there" + query_found);
                    query_found = true;
                }
            })
            if (query_found && email != "" && password != "") {
            res.redirect("/home_page");
            }// if not in database, "invalid username or password"
            else {
                res.send("<!DOCTYPE html>\n" +
                    "<html lang=\"en\">\n" +
                    "\n" +
                    "<head>\n" +
                    "    <meta charset=\"UTF-8\" />\n" +
                    "    <title>Weather Application Login</title>\n" +
                    "</head>\n" +
                    "\n" +
                    "<body>\n" +
                    "    <h1>Real Time Weather Application Login</h1>\n" +
                    "    <form action=\"/login_page\" method=\"post\">\n" +
                    "        <div>\n" +
                    "            <label>Email</label>\n" +
                    "            <input type=\"text\" name=\"email\" id=\"user\" />\n" +
                    "        </div>\n" +
                    "        <div>\n" +
                    "            <label>Password</label>\n" +
                    "            <input type=\"password\" name=\"password\"\n" +
                    "                   id=\"pass\" />\n" +
                    "        </div>\n" +
                    "        <button type=\"submit\">\n" +
                    "            Submit\n" +
                    "          </button>\n" +
                    "    </form>\n" +
                    "<form action=\"/login_page_create_account\">\n" +
                    "    <button type=\"submit\">Create Account</button>\n" +
                    "</form>\n" +
                    "Invalid Username or Password </body>\n" +
                    "\n" +
                    "</html>");
            }
        })
    });
app.get('/login_page_create_account',
    (req, res) => {
        res.redirect('create_account');
    });

// HOME PAGE
app.get('/home_page',
    (req, res) => {
        res.render('home_page');
    });
app.post('/log_out',
    (req, res) => {
        res.redirect('/login_page');
    });


// CREATE ACCOUNT PAGE
app.get('/create_account',
    (req, res) => {
        res.render('create_account');
    });
app.post('/create_account',
    (req, res) => {
        const {email, password, first_name, last_name, role} = req.body;
        const email_is_valid = validator.validate(email);
        // account exists
        let query_found = false;
        // query the database to check for valid email and password.
        sql = 'SELECT * FROM User';
        db.all(sql, [], (err, rows) => {
            if (err) return console.error(err.message);
            rows.forEach(row => {
                if (row.email == email) {
                    //console.log(row.email);
                    // console.log(email);
                    //console.log(row.password);
                    //console.log(password);
                    // console.log(row);

                    //console.log( "hi there" + query_found);
                    query_found = true;
                }
            })
            if (query_found && (email != null && password != null)) {
                res.send("<!DOCTYPE html>\n" +
                    "<html lang=\"en\">\n" +
                    "\n" +
                    "<head>\n" +
                    "    <meta charset=\"UTF-8\" />\n" +
                    "    <title>Weather Application Login</title>\n" +
                    "</head>\n" +
                    "\n" +
                    "<body>\n" +
                    "    <h1>Create New Acccount</h1>\n" +
                    "    <form action=\"/create_account\" method=\"post\">\n" +
                    "        <div>\n" +
                    "            <label>Email</label>\n" +
                    "            <input type=\"text\" name=\"email\" id=\"email\" />\n" +
                    "        </div>\n" +
                    "        <div>\n" +
                    "            <label>Password</label>\n" +
                    "            <input type=\"password\" name=\"password\"\n" +
                    "                   id=\"password\" />\n" +
                    "        </div>\n" +
                    "        <div>\n" +
                    "            <label>First Name</label>\n" +
                    "            <input type=\"text\" name=\"first_name\"\n" +
                    "                   id=\"first_name\" />\n" +
                    "        </div>\n" +
                    "        <div>\n" +
                    "            <label>Last Name</label>\n" +
                    "            <input type=\"text\" name=\"last_name\"\n" +
                    "                   id=\"last_name\" />\n" +
                    "        </div>\n" +
                    "        <div>\n" +
                    "            <label>Role</label>\n" +
                    "            <input type=\"text\" name=\"role\"\n" +
                    "                   id=\"role\" />\n" +
                    "        </div>\n" +
                    "        <button type=\"submit\">\n" +
                    "            Submit\n" +
                    "          </button>\n" +
                    "    </form>\n" +
                    "Email already used </body>\n" +
                    "\n" +
                    "</html>");
            }
            else if (!email_is_valid) {
                res.send("<!DOCTYPE html>\n" +
                    "<html lang=\"en\">\n" +
                    "\n" +
                    "<head>\n" +
                    "    <meta charset=\"UTF-8\" />\n" +
                    "    <title>Weather Application Login</title>\n" +
                    "</head>\n" +
                    "\n" +
                    "<body>\n" +
                    "    <h1>Create New Acccount</h1>\n" +
                    "    <form action=\"/create_account\" method=\"post\">\n" +
                    "        <div>\n" +
                    "            <label>Email</label>\n" +
                    "            <input type=\"text\" name=\"email\" id=\"email\" />\n" +
                    "        </div>\n" +
                    "        <div>\n" +
                    "            <label>Password</label>\n" +
                    "            <input type=\"password\" name=\"password\"\n" +
                    "                   id=\"password\" />\n" +
                    "        </div>\n" +
                    "        <div>\n" +
                    "            <label>First Name</label>\n" +
                    "            <input type=\"text\" name=\"first_name\"\n" +
                    "                   id=\"first_name\" />\n" +
                    "        </div>\n" +
                    "        <div>\n" +
                    "            <label>Last Name</label>\n" +
                    "            <input type=\"text\" name=\"last_name\"\n" +
                    "                   id=\"last_name\" />\n" +
                    "        </div>\n" +
                    "        <div>\n" +
                    "            <label>Role</label>\n" +
                    "            <input type=\"text\" name=\"role\"\n" +
                    "                   id=\"role\" />\n" +
                    "        </div>\n" +
                    "        <button type=\"submit\">\n" +
                    "            Submit\n" +
                    "          </button>\n" +
                    "    </form>\n" +
                    "email field is not a real email </body>\n" +
                    "\n" +
                    "</html>");
            }

            // password is not long enough.
            if (password.length <= 4) {

            }

        });

        // email not valid

        // password is not long enough

        // no fields in any.

        //
        sql = 'INSERT INTO User(email, password, first_name, last_name, role) VALUES (?, ?, ?, ?, ?)';
        db.run(sql, [email, password, first_name, last_name, role], (err) => {
            if (err) return console.error(err.message);
        } );

        res.redirect('login_page');
    });

app.listen(3000,
    () => {
        console.log(`Server is running at http://localhost:${port}`);
    });