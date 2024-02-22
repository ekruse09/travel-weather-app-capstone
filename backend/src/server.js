const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const app = express();
const port = process.env.PORT || 3000;
const validator = require("email-validator");



let sql;
const sqlite3 = require("sqlite3").verbose()

const db = new sqlite3.Database('./backend/src/test.db', sqlite3.OPEN_READWRITE, (err) => {
    if (err) {
        console.error(err.message);
    } else {
        console.log('Connected to the SQLite database.');
        app.listen(port, () => {
            console.log(`Server is running at http://localhost:${port}`);
        });
    }
});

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

    const bcrypt = require('bcrypt');
    const saltRounds = 10; // for bcrypt
    
    app.post('/create_account', async (req, res) => {
        const { email, password, first_name, last_name, role } = req.body;
        const email_is_valid = validator.validate(email);
    
        // Email validation
        if (!email_is_valid) {
            // Return error message to user
            return res.send("Please enter a valid email address.");
        }
    
        // Password length check
        if (password.length <= 4) {
            // Return error message to user
            return res.send("Password must be longer than 4 characters.");
        }
    
        try {
            // Check if email already exists
            const emailExists = await checkEmailExists(email);
            if (emailExists) {
                // Return error message to user
                return res.send("Email already in use.");
            }
    
            // Hash password
            const hashedPassword = await bcrypt.hash(password, saltRounds);
    
            // Insert new user into the database
            const sql = 'INSERT INTO User(email, password, first_name, last_name, role) VALUES (?, ?, ?, ?, ?)';
            await db.run(sql, [email, hashedPassword, first_name, last_name, role]);
    
            // Redirect to login page after successful account creation
            res.redirect('/login_page');
        } catch (error) {
            console.error(error.message);
            res.send("An error occurred while creating your account. Please try again.");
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

/*DELETE USER */
app.post('/delete_user', (req, res) => {
    const { id } = req.body; // ID of the user to delete
    const sql = 'DELETE FROM User WHERE id = ?';
    
    db.run(sql, [id], (err) => {
        if (err) {
            console.error(err.message);
            res.status(500).send("An error occurred while deleting the user.");
            return;
        }
        res.send("User deleted successfully.");
    });
});