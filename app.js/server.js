// loads the settings from the .env file
require('dotenv').config();

// imports the packages used for the website
const express = require('express');
const session = require('express-session');
const bcrypt = require('bcrypt');
const multer = require('multer');
const path = require('path');

// connects to the database
const connection = require('./db');

// save recipes
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname,'public/uploads/recipes'));
    },

    filename: (req, file, cb) => {
        const uniqueName = Date.now()+path.extname(file.originalname);
        cb(null, uniqueName);
    }
});
// photo upload feature
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});


// creates the website
const app = express();
// allows the website to use files in public folder
app.use(express.static(__dirname + '/public'));

// shows which page or route is being requested
app.use((req,res,next)=>{
console.log('REQUEST RECEIVED:', req.method, req.url);
    next();
})

// shows the create account page 
app.get('/create-account', (req, res) => {

    res.sendFile(__dirname + '/public/create-account.html');
});

// reads info from form 
app.use(express.urlencoded(
    { 
     extended: true 
    }));
app.use(express.json());

// remebers who is logged in 
app.use(session({
    secret: process.env.SESSION_SECRET || 'byte-to-bite-secret',
    resave: false,
    saveUninitialized: false
}));

// checks to see if its admin
function isAdmin(req, res, next) {
    if ( !req.session.userId || req.session.role !== 'admin' ) {
        return res.status(403).json({ error: 'Admin access required.' });
    }
    next();
}


// creates the home page
app.get('/', (req, res) => {

    // prints a message on the home page
    res.send('Welcome to Byte to Bite! ' );
});

// create account page
app.get('/create-account', (req, res) => {
    console.log('Create account route was reached ' );
    // create page messages
    res.send(`
        <h1>Create Account</h1>
        <form action="/register" method="post">
            <label>Username:</label>
            <input type="text" name="username" required>
            <br>
            <label>Email:</label>
            <input type="email" name="email" required>
            <br>

            <label>Password:</label>
            <input type="password" name="password" required>
            <br>

            <button type="submit">Register</button>
        </form>
        <a href="/login">Already have an account? Log in here.</a>
    `);
});

// saves new account
app.post('/register', (req, res) => {
    //gets info
    const username = req.body.username;
    const email = req.body.email;
    const password = req.body.password;
    // make sure its not blank
    if (!username || !email || !password) {
        return res.send('Please fill in all fields.');
    }
    // protc. pass
    bcrypt.hash(password, 10, (err, hashedPassword) => {
        if (err) {
            return res.send('Error creating account ');
        }

        // saves new user
        const sql = 'INSERT INTO user (username, email, password_hash) VALUES (?, ?, ?)';
        connection.query(sql, [username, email, hashedPassword], (err, result ) =>  {
            if (err) {
                console.log(err); 
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.send('Username or email already exists.  ');
                }
                return res.send('Database error: '+ err.code +' - '+ err.message);
            }

            return res.send('Account created successfully! You can now <a href="/login">log in</a>.');
        });
    });
});
// login page
app.get('/login', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Byte to Bite</title>
            <style>
                body {
                    margin: 0;
                    background-color: #caf0f8;
                    font-family: Arial, sans-serif;
                    color: #003049;
                }
                .page-container {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    padding-top: 45px;
                }
                .logo {
                    display: flex;

                    align-items: center;
                    margin-bottom: 20px;
                }

                .logo img {
                    width: 550px;
                    height: auto;
                    object-fit: contain;
                }

                .login-title {
                    font-size: 38px;
                    font-weight: normal;
                    margin-top: 10px;
                    margin-bottom: 35px;
                }

                .login-box {
                    background-color: #d9d9d9b5;
                    width: 750px;
                    padding: 50px 100px 30px 100px;
                    box-sizing: border-box;
                    border-radius: 35px;
                }

                label {
                    display: block;
                    font-size: 20px;
                    margin-left: 20px;
                    margin-bottom: 5px;
                    color: #1D6685;
                }
                input {
                    width: 100%;
                    border: 3px solid #777;
                    border-radius: 40px;
                    background-color: #EAF3F7;
                    padding: 0 20px;
                    font-size: 18px;
                    box-sizing: border-box;
                }
                .form-group {
                    margin-bottom: 45px;
                }

                .password-container {
                    position: relative;
                }

                .password-container input {
                    padding-right: 55px;
                }
                .eye-button {
                    position: absolute;
                    right: 18px;
                    top: 50%;
                    transform: translateY(-50%);
                    background: none;
                    border: none;
                    cursor: pointer;
                    font-size: 23px;
                }

                .forgot-password {
                    text-align: right;
                    margin-top: 10px;
                    font-size: 17px;
                }

                .login-button {
                    display: block;
                    width: 60%;
                    height: 60px;
                    margin: 10px auto 0 auto;
                    border: 3px solid black;
                    border-radius: 40px;
                    background-color: #D9D9D9;
                    font-size: 19px;
                    cursor: pointer;
                }

                .login-button:hover {
                    background-color: #caf0f8;
                }

                .create-account {
                    text-align: center;
                    margin-top: 25px;
                }

                .create-account a {
                    color: #1D6685;
                }

                @media (max-width: 768px) {
                    .login-box {
                        width: 90%;
                        padding: 35px 30px;
                    }

                    .logo img {
                        width: 300px;
                        height: auto;
                    }
                }
            </style>
        </head>
        <body>
            <div class="page-container">
                <div class="logo">
                    <img src = "/images/byte-to-bite-logo.png"
                    alt ="Byte to Bite Logo" >
                </div>

                <h2 class="login-title">Login</h2>
                <div class="login-box">
                    <form action="/login" method="post">
                        <div class="form-group">
                            <label for="username">Username</label>
                            <input id="username" type="text" name="username" required>
                        </div>
                        <div class="form-group">
                            <label for="loginPassword">Password </label>
                            <div class="password-container" >
                            <input id="loginPassword" type="password" name="password" required>
                                <button type= "button" class= "eye-button" id= "togglePassword" aria-label="Toggle password visibility" onclick="togglePasswordVisibility()">👁️</button>
                            </div>
                            <div class="forgot-password"> Forgot password? </div>
                        </div>

                        <button type="submit" class= " login-button "> Log in </button>
                    </form>

                    <div class="create-account ">   
                        Need an account? <a href ="/create-account "> Create one here. </a>
                    </div>
                </div>
            </div>

            <script>
                function togglePasswordVisibility() {
                    const passwordInput = document.getElementById('loginPassword');
                    const icon = document.getElementById('togglePassword');

                    if (passwordInput.type === 'password') {
                        passwordInput.type = 'text';
                        icon.textContent = '🙈';
                    } else {
                        passwordInput.type = 'password';
                        icon.textContent = '👁️';
                    }
                }
            </script>
        </body>
        </html>
    `);
});

// logs out
app.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.send('Error logging out.');
        }

        res.redirect('/login');
    });
}); 

 // logs in 
app.post('/login', (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    if (!username || !password) {
        return res.send('Please enter both username and password.');
    }

    const sql = 'SELECT * FROM user WHERE username = ?';

    connection.query(sql, [username], (err, results) => {
        if (err) {
            console.log(err);
            return res.send('Login failed.');
        }

        if (results.length === 0) {
            return res.send('Invalid username or password.');
        }

        const user = results[0];

        bcrypt.compare(password, user.password_hash, (err, isMatch) => {
            if (err || !isMatch) {
                return res.send('Invalid username or password.');
            }

            req.session.userId = user.user_id;
            req.session.role = user.role;

            req.session.save((err) => {
                if (err) {
                    return res.send('Error saving session.');
                }

            // checks if admin
            if (user.role === 'admin') {
                return res.redirect('/admin-dashboard');
            }

            return res.redirect('/pages/my-recipes.html');
        });
    });
});
});


 // new MT for admin
app.post('/api/admin/meal-types', isAdmin, (req, res) => {
    const name = req.body.name;

    if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({ error: 'Enter a meal type.' });
    }

    const mealTypeName = name.trim();

    // checks if meak tyoe is alareayd there
    const checkSQL = `
        SELECT * FROM meal_type
        WHERE LOWER(meal_type_name) = LOWER(?)
    `;

    connection.query(checkSQL, [mealTypeName], (err, results) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ error: 'Could not check meal type.' });
        }

        if (results.length > 0) {
            return res.status(400).json({ error: 'That meal type already exists.' });
        }

        // saves the MT
        const insertSQL = 'INSERT INTO meal_type (meal_type_name) VALUES (?)';

        connection.query(insertSQL, [mealTypeName], (err) => {
            if (err) {
                console.log(err);
                return res.status(500).json({ error: 'Could not add meal type.' });
            }

            res.status(201).json({ message: 'Meal type added successfully.' });
        });
    });
});
// adds a new cuisine
app.post('/api/admin/cuisines', isAdmin, (req, res) => {
    const name = req.body.name;

    if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({ error: 'Enter a cuisine.' });
    }
const cuisineName = name.trim();

    // double checks if C is there
    const checkSQL = `
        SELECT * FROM cuisine_type
        WHERE LOWER(cuisine_name) = LOWER(?)
    `;
    connection.query(checkSQL, [cuisineName], (err, results) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ error: 'Could not check cuisine.' });
        }
              if (results.length > 0) {
            return res.status(400).json({ error: 'That cuisine already exists.' });
        }
                // saves the new cuisine
        const insertSQL = 'INSERT INTO cuisine_type (cuisine_name) VALUES (?)';

        connection.query(insertSQL, [cuisineName], (err) => {
            if (err) {
                console.log(err);
                return res.status(500).json({ error: 'Could not add cuisine.' });
            }

            res.status(201).json({ message: 'Cuisine added successfully.' });
        });
    });
});
// deletes a MT
app.delete('/api/admin/meal-types/:id', isAdmin, (req, res) => {
    const mealTypeID = Number(req.params.id);

    if (!Number.isInteger(mealTypeID) || mealTypeID <= 0) {
        return res.status(400).json({ error: 'Invalid meal type.' });
    }

    const checkSQL = 'SELECT COUNT(*) AS total FROM recipes WHERE meal_type_id = ?';

    connection.query(checkSQL, [mealTypeID], (err, results) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ error: 'Could not check meal type.' });
        }

        if (results[0].total > 0) {
            return res.status(400).json({
                error: 'Cannot delete this meal type because recipes are using it.'
            });
        }

        connection.query('DELETE FROM meal_type WHERE meal_type_id = ?', [mealTypeID], (err, result) => {
            if (err) {
                console.log(err);
                return res.status(500).json({ error: 'Could not delete meal type.' });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({ error: 'Meal type not found.' });
            }

            res.json({ message: 'Meal type deleted successfully.' });
        });
    });
});
// deletes a cuisine
app.delete('/api/admin/cuisines/:id', isAdmin, (req, res) => {
    const cuisineID = Number(req.params.id);

    if (!Number.isInteger(cuisineID) || cuisineID <= 0) {
        return res.status(400).json({ error: 'Invalid cuisine.'   }); 
    }

    const checkSQL = 'SELECT COUNT(*) AS total FROM recipes WHERE cuisine_id = ?';

    connection.query(checkSQL, [cuisineID], (err, results) => {
        if (err) {
          console.log(err );
            return res.status(500).json({ error: 'Could not check cuisine. ' });
        }

        if (results[0].total > 0) {
            return res.status(400).json( {
                error: ' Cannot delete this cuisine because recipes are using it.'
            });  
        }

        connection.query('DELETE FROM cuisine_type WHERE cuisine_id = ?', [cuisineID], (err, result) => {
            if (err) {
                console.log(err);
                return res.status(500).json({ error: 'Could not delete cuisine.' });
            }

            if (result.affectedRows === 0 ) {
                return res.status(404).json({ error: 'Cuisine not found. ' });
            }

            res.json({ message: 'Cuisine deleted successfully.' });
        });
    });
});


// shows the admin dashboard
app.get('/admin-dashboard', (req, res) => {
    // sees if admin is logging
    if (!req.session.userId || req.session.role !== 'admin') {
        return res.redirect('/login');
    }

    res.sendFile(__dirname + '/admin-dashboard.html');
});

//gets the MT and C 
app.get('/api/recipe-options', (req, res) =>{
    //gets MT
    connection.query('SELECT * FROM meal_type', (err, mealTypes) =>{
        if(err){
            console.log(err);
            return res.status(500).json({error: 'could not get meal types'});

        }
        //gets C
        connection.query('SELECT * FROM cuisine_type', (err, cuisines) => {
             if(err){
            console.log(err);
            return res.status(500).json({error: 'could not get cuisines'});
        }
        //sends back to websiet
        res.json({
            mealTypes: mealTypes, cuisines: cuisines });
        });
    });
});
// email of user
app.get('/api/account', (req, res) => {

    //checjer user login
    if (!req.session.userId) {
        return res.status(401).send('You are not logged in.');
    }

    // gets email
    const sql = 'SELECT email FROM user WHERE user_id = ?';
    connection.query(sql, [req.session.userId], (err, results) => {
        if (err) {

            console.log(err);
            return res.status(500).send('Could not get account information.');
        }

        res.json(results[0]);

    });
});
// recipe details page
app.get('/api/my-recipes', (req, res) => {
    // see if user log in 
    if (!req.session.userId) {
        return res.status(401).send('You are not logged in.');

    }

    const sql = `
        SELECT recipes.*, meal_type.meal_type_name, cuisine_type.cuisine_name
        FROM recipes
        INNER JOIN meal_type
            ON recipes.meal_type_id = meal_type.meal_type_id
        INNER JOIN cuisine_type
            ON recipes.cuisine_id = cuisine_type.cuisine_id
        WHERE recipes.USER_id = ?
    `;

    connection.query(sql, [req.session.userId], (err, recipes) => {

        if (err) {
            console.log(err);
            return res.status(500).json({
                 error: 'Could not get recipes.' });
        }
        res.set('Cache-Control', 'no-store');
        res.json(recipes);
    });
});


// fav recipes
app.get('/api/favorites', (req, res) => {
    if (!req.session.userId) {
        return res.status(401).send('You are not logged in.');
    }

    const sql = `
        SELECT recipes.*
        FROM favorites
        JOIN recipes ON favorites.recipe_id = recipes.recipe_id
        WHERE favorites.USER_id = ?
    `;

    connection.query(sql, [req.session.userId], (err, recipes) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ error: 'Could not get favorites.' });
        }

        res.json(recipes);
    });
});


//fav recipes added
app.post('/api/favorites/:id', (req, res) => {

    if (!req.session.userId) {
        return res.status(401).send('You are not logged in.');
    }

    const recipeID = req.params.id;
    const sql = `
        INSERT INTO favorites (USER_id, recipe_id)
        SELECT ?, recipe_id
        FROM recipes
        WHERE recipe_id = ? AND USER_id = ?
    `;


    connection.query(sql, [
        req.session.userId,
        recipeID,
        req.session.userId
    ], (err, result) => {

        if (err) {
            console.log(err);

            return res.status(500).send('Could not add favorite.');
        }

        if (result.affectedRows === 0) {
            return res.status(404).send('Recipe not found.');

        }

        res.send('Recipe added to favorites!');


    });
});


// fav recipe removed
app.delete('/api/favorites/:id', (req, res) => {
    if (!req.session.userId) {
        return res.status(401).send('You are not logged in.');
    }



    const recipeID = req.params.id;

    const sql = `
        DELETE FROM favorites
        WHERE recipe_id = ? AND USER_id = ?
    `;

    connection.query(sql, [recipeID, req.session.userId], (err) => {
        if (err) {

            console.log(err);
            return res.status(500).send('Could not remove favorite.');
        }
        res.send('Recipe removed from favorites! ');   
    });
});
// edit recipe
app.get('/api/recipe/:id', (req, res) => {

    // if useer is login
    if (!req.session.userId) {
        
        return res.status(401).send('You are not logged in.');
    }

    const recipeID = req.params.id;

    // recipe information
    const sql = `
        SELECT recipes.*, meal_type.meal_type_name, cuisine_type.cuisine_name
        FROM recipes
        LEFT JOIN meal_type
            ON recipes.meal_type_id = meal_type.meal_type_id
        LEFT JOIN cuisine_type 
            ON recipes.cuisine_id = cuisine_type.cuisine_id
        WHERE recipes.recipe_id = ? AND recipes.USER_id = ?

    `;



    connection.query(sql, [recipeID, req.session.userId], (err, recipes) => {

        if (err) {
            console.log(err);

            return res.status(500).json({ error: 'Could not get recipe.' });
        }

        // checks if the recipe exists
        if (recipes.length === 0) {
            return res.status(404).json({ error: 'Recipe not found.' });

        }

        // stores the recipe information
        const recipe = recipes[0];
        // MT saved for this recipe
        connection.query(
            'SELECT meal_type_id FROM recipe_meal_type WHERE recipe_id = ?',
            [recipeID],
            (err, mealTypes) => {
                if (err) {
                    console.log(err);
                    return res.status(500).json({ error: 'Could not get meal types.' });
                }

                // gets all C saved for this recipe
                connection.query(
                    'SELECT cuisine_id FROM recipe_cuisine WHERE recipe_id = ?',
                    [recipeID],
                    (err, cuisines) => {

                        if (err) {
                            console.log(err);
                            return res.status(500).json({ error: 'Could not get cuisines.' });
                        }

                        // add id to. recipes 
                        recipe.meal_type_ids = mealTypes.map(meal => meal.meal_type_id);
                        recipe.cuisine_ids = cuisines.map(cuisine => cuisine.cuisine_id);

                        // sends the recipe information to website
                        res.json(recipe);
                    }
                );
            }
        );
    });
});
// saves a new recipe

app.post('/add-recipe', upload.single('recipe-image'), (req, res) => {
   // sees if the user is logged in
    if (!req.session.userId) {
        return res.redirect('/login');
    }


    // get the information from the form
    const recipeName = req.body['recipe-title'];
    const mealTypes = [].concat(req.body['meal-type']||[]) ; 
    const cuisines = [].concat(req.body['cuisine']||[]); 
 
    const cookingTime = parseInt(req.body['estimate-time']);
    const difficulty = req.body.difficulty;
    const servingSize = req.body['serving-size'];
    const instructions = req.body.instructions;

    //uploaded recipe image
    const recipeImage = req.file
        ? '/uploads/recipes/' + req.file.filename
        : null; 

    // ingredient information
    const amount = [].concat(req.body.amount || []);
    const measurements = [].concat(req.body.measurement || []);
    const otherMeasurements = [].concat(req.body['other-measurement'] || []);
    const ingredientNames = [].concat(req.body['ingredient-name'] || []);

    // makes sure at least one MT and C are selected
    if (mealTypes.length === 0 || cuisines.length === 0) {
        return res.status(400).send('Please select at least one meal type and cuisine.  ');
    }

    //  ingredients info together
    const ingredients = ingredientNames
        .map((name, index) => {
            let measurement = measurements[index];    

            if (measurement === 'other') {
                measurement = otherMeasurements[index];
            }   

            return (amount[index] || '') + ' ' +
                (measurement || '') + ' ' + name;
        })

        .filter(name => name.trim() !== '')
        .join('\n');
        console.log('INGREDIENTS TO SAVE:', ingredients);

    // ==recipe into the database
    const sql = `
        INSERT INTO recipes
        (recipe_name, ingredients, instructions, cooking_time, USER_id, meal_type_id, cuisine_id, difficulty, serving_size, recipe_image)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    connection.query(sql, [
        recipeName, ingredients, instructions, cookingTime, req.session.userId, mealTypes[0],  cuisines[0], difficulty,
        servingSize,recipeImage
    ], (err, result) => {

        if (err) {
            console.log('SAVE RECIPE ERROR:', err);

            return res.status(500).send('Database error: ' + err.message);
        }

        // recipe Id
        const recipeID = result.insertId;

        const mealTypeValues = mealTypes.map(mealTypeID => [
            recipeID, mealTypeID
        ]);

        //  meal types saved
        connection.query(
            'INSERT INTO recipe_meal_type (recipe_id, meal_type_id) VALUES ?' ,
        
            [mealTypeValues],
            (err) => {

                if (err) {
                    console.log('SAVE MEAL TYPES ERROR:', err);


                    return res.status(500).send('Error saving meal types: ' + err.message);
                }

                //saves the selected C
                const cuisineValues = cuisines.map(cuisineID => [
                    recipeID, cuisineID
                ]);

                // cusines saved.        
                connection.query( 'INSERT INTO recipe_cuisine (recipe_id, cuisine_id) VALUES ?',
                    [cuisineValues],
                    (err) => {

                        if (err) {
                            console.log('SAVE CUISINES ERROR:', err);

                            return res.status(500).send('Error saving cuisines: ' + err.message);
                        }

                        console.log('RECIPE SAVED SUCCESSFULLY');  

                        res.redirect('/pages/my-recipes.html');
                    }


                );
            }
        );
    });
});


// recipes gets updated 
app.post('/edit-recipe/:id', (req, res) => {

    // sees id the user is logged in or nor 
    if (!req.session.userId) {
        return res.redirect('/login');
    }

    // recipes info from the form 
    const recipeID = req.params.id ;
    const recipeName = req.body['recipe-title'];
    // gets all selected MT and C
    const mealTypes =[].concat(req.body['meal-type']||[]);
    const cuisines = [].concat(req.body['cuisine']||[]);
    const cookingTime = parseInt(req.body['estimate-time'] );
    const difficulty  = req.body.difficulty;
    const servingSize = req.body['serving-size'];  
     const instructions = req.body.instructions;   

    // makes sure at least one meal type and cuisine are selected
    if (mealTypes.length === 0 || cuisines.length === 0) {
        return res.status(400).send('Please select at least one meal type and cuisine.');
    }

    // ingredient information
    const amount = [].concat(req.body.amount || []);
    const measurements = [].concat(req.body.measurement || []);
    const otherMeasurements = [].concat(req.body['other-measurement'] || []);
    const ingredientNames = [].concat(req.body['ingredient-name'] || []);

    // takes ingreadted into text 
    const ingredients = ingredientNames
        .map((name,index) =>  {
            let measurement =  measurements[index] ;

            if(measurement === 'other') {
                measurement = otherMeasurements[index]; 

            
            }

            return (amount[index] || '') + ' ' +
                (measurement || '') + ' ' + name;
        })
        .filter(name => name.trim()!=='')
        .join('\n');


    // updates recipe
    const sql = `
        UPDATE recipes
        SET recipe_name = ?, ingredients = ?, instructions = ?, cooking_time = ?, meal_type_id = ?, cuisine_id = ?, difficulty = ?, serving_size = ?
        WHERE recipe_id = ? AND USER_id = ?
    `;

    connection.query(sql, [ recipeName,ingredients,instructions,cookingTime,mealTypes[0],cuisines[0], difficulty, servingSize, recipeID,
        req.session.userId
    ], (err,  result) =>  {

        if (err)  {
            console.log('EDIT RECIPE ERROR:', err);    
            return res.status(500).send('Error updating recipe: ' + err.message);   

        }

        if (result.affectedRows === 0) {

            return res.status(404).send('Recipe not found.');
        }

        connection.query(
            'DELETE FROM recipe_meal_type WHERE recipe_id = ?', [recipeID],
            (err) => {
                if (err) {

                    console.log('DELETE OLD MEAL TYPES ERROR:', err);

                    return res.status(500).send('Error updating meal types: ' + err.message);
                }

                // takes new meal types 
                const mealTypeValues = mealTypes.map(mealTypeID => [
                    recipeID,
                    mealTypeID
                ]);

                // meal types saved
                connection.query(
                    'INSERT INTO recipe_meal_type (recipe_id, meal_type_id) VALUES ?',

                    [mealTypeValues],
                    (err) => {

                        if (err) {
                            console.log('EDIT MEAL TYPES ERROR:', err);
                            return res.status(500).send('Error saving meal types: ' + err.message);

                        }

                        // takes away old cuisines
                        connection.query(
                            'DELETE FROM recipe_cuisine WHERE recipe_id = ?',
                            [recipeID],
                            (err) => {
                                if (err) {
                                    console.log('DELETE OLD CUISINES ERROR:', err);
                                    return res.status(500).send('Error updating cuisines: ' + err.message);

                                }

                                // prepares the new cuisin 
                                const cuisineValues = cuisines.map(cuisineID => [
                                    recipeID, cuisineID
                                ]);

                                // saves the new cuisine selections
                                connection.query( 'INSERT INTO recipe_cuisine (recipe_id, cuisine_id) VALUES ?', [cuisineValues],
                                    (err) => {

                                        if (err) {
                                            console.log('EDIT CUISINES ERROR:', err);
                                            return res.status(500).send('Error saving cuisines: ' + err.message);
                                        }
                                        console.log('RECIPE UPDATED SUCCESSFULLY');
                                        // returns to the recipes page
                                        res.redirect('/pages/my-recipes.html');
                                    }
                                );
                            }
                        );
                    }
                );
            }
        );
    });
});


 // deletes a recipe   
app.delete('/api/recipes/:id', (req, res) => {
console.log('DELETE REQUEST RECEIVED:', req.params.id);     
    // see if user loggin 
    if ( !req.session.userId) {
        return res.status(401).send('You are not logged in.');
    }     

    // recipe ID

    const recipeID = req.params.id;

    // recipes gettin deledted from fav list 
    const favoriteSQL = `  
        DELETE FROM favorites
        WHERE recipe_id = ? AND USER_id = ?      
    `;

    connection.query(favoriteSQL, [recipeID, req.session.userId], (err) => {
        if (err) { 
            console.log(err);
            return res.status(500).send('Could not remove recipe from favorites.');  
        }

        // deletes the recipe
        const recipeSQL = ` 
            DELETE FROM recipes
            WHERE recipe_id = ? AND USER_id = ?    
        `;

        connection.query(recipeSQL, [recipeID, req.session.userId], (err, result) => {
            if (err) {
            console.log(err);
                return res.status(500).send('Could not delete recipe.');
            }
            if (result.affectedRows === 0) {
                return res.status(404).send('Recipe not found.') ;
            }
            res.send('Recipe deleted successfully!');
        });
    });
});



// starts the website
app.listen(3000, () => {
    // prints a message when the website starts
    console.log('Byte to Bite is running on port 3000');

});
