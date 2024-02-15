const express = require('express');
const path = require('path');
const app = express();
const port = process.env.PORT || 3000;

// app.use(express.static(path.join(__dirname, '../../frontend/src')));

// Set EJS as templating engine
app.set('view engine', 'ejs');
//app.use(express.static(path.join(__dirname, '../../frontend/src')));
// sets path of views folder
app.set('views', '../../frontend/src/views')

app.get('/',
    (req, res) => {
        res.redirect('/login_page');
    });

app.get('/login_page',
    (req, res) => {
        res.render('login_page');
    });

app.post('/login_page',
    (req, res) => {
        // check database stuff

        // if not in database, "invalid username or password"

        // else render the weather application
        res.redirect("/home_page");
    });


app.get('/home_page',
    (req, res) => {
        res.render('home_page');
    });
app.post('/log_out',
    (req, res) => {
        res.redirect('/login_page');
    });

app.listen(3000,
    () => {
        console.log(`Server is running at http://localhost:${port}`);
    });