// loads the database password
require('dotenv').config();

// imports mysql 
const mysql = require('mysql2');
// gets the database connection
const connection = mysql.createConnection({
    host: 'localhost',  
    user: 'root',
    password: process.env.DB_PASSWORD ,
    database: 'byte_to_bite'
});  

// connects the database
connection.connect((err) => { 
    if (err) {  
        console.log('Database connection failed: ', err);
        return;   
    }
    console.log('Connected to Byte to Bite database. ');  
});

// sends the connection so server.js
module.exports = connection;

